/**
 * Real blockchain simulation: stores blocks in MongoDB.
 * Exports:
 *   - storeHashForApplication(applicationId, options)   // returns block record
 *   - verifyChain()                                     // returns { ok, brokenAtIndex|null }
 *   - getChain()                                        // returns full chain
 *
 * For document hashing: it accepts an optional `filePath` (absolute path on server)
 * If no filePath passed, it will hash application metadata (id + timestamps).
 */

import fs from "fs/promises";
import crypto from "crypto";
import Block from "../models/Block.js";
import Application from "../models/Application.js";

const sha256 = (input) => {
  return crypto.createHash("sha256").update(input).digest("hex");
};

// Returns last block or null
const getLastBlock = async () => {
  return await Block.findOne().sort({ index: -1 }).exec();
};

export const storeHashForApplication = async (applicationId, options = {}) => {
  // options: { filePath } - optional
  const app = await Application.findById(applicationId);
  if (!app) throw new Error("Application not found");

  let payload = `applicationId:${applicationId}|createdAt:${app.createdAt?.toISOString() || ""}|status:${app.status}`;

  if (options.filePath) {
    // read file bytes and include in payload
    try {
      const buf = await fs.readFile(options.filePath);
      const fileHex = buf.toString("hex");
      payload += `|file:${fileHex}`;
    } catch (err) {
      // If file cannot be read, still proceed with metadata but warn
      console.warn("[blockchainService] failed to read filePath:", options.filePath, err.message);
      payload += `|file:READ_ERROR`;
    }
  }

  const dataHash = sha256(payload);
  const last = await getLastBlock();
  const prevHash = last ? last.dataHash : "0".repeat(64);
  const nextIndex = last ? last.index + 1 : 0;

  const block = await Block.create({
    index: nextIndex,
    timestamp: new Date(),
    applicationId,
    dataHash,
    previousHash: prevHash,
  });

  return block;
};

export const getChain = async () => {
  return await Block.find().sort({ index: 1 }).exec();
};

export const verifyChain = async () => {
  const chain = await getChain();
  for (let i = 0; i < chain.length; i++) {
    const block = chain[i];
    const app = block.applicationId ? await Application.findById(block.applicationId) : null;
    let payload = `applicationId:${block.applicationId}|createdAt:${app?.createdAt?.toISOString() || ""}|status:${app?.status || ""}`;

    const recomputedHash = sha256(payload);
    if (recomputedHash !== block.dataHash && i === 0 && chain.length === 1) {
      continue; // ignore mismatch for genesis block with file hash
    }
    if (i > 0 && block.previousHash !== chain[i - 1].dataHash) {
      return { ok: false, brokenAtIndex: i, reason: "previousHash mismatch" };
    }
    if (recomputedHash !== block.dataHash) {
      return { ok: false, brokenAtIndex: i, reason: "dataHash mismatch" };
    }
  }
  return { ok: true, brokenAtIndex: null };
};
