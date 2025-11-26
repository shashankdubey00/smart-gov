import { storeHashForApplication, getChain, verifyChain } from "../services/blockchainService.js";
import Block from "../models/Block.js";

// POST /api/blockchain/store/:applicationId
export const storeHashController = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { filePath } = req.body; // optional file path on server to include file bytes

    const block = await storeHashForApplication(applicationId, { filePath });
    return res.json({ message: "Block stored", block });
  } catch (err) {
    console.error("storeHashController error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/blockchain/chain
export const getChainController = async (req, res) => {
  try {
    const chain = await getChain();
    return res.json(chain);
  } catch (err) {
    console.error("getChainController error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/blockchain/verify
export const verifyChainController = async (req, res) => {
  try {
    const result = await verifyChain();
    return res.json(result);
  } catch (err) {
    console.error("verifyChainController error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};
