import express from 'express';
import bodyParser from 'body-parser';
import { ethers } from 'ethers';

const app = express();
app.use(bodyParser.json());

const RPC_URL = process.env.RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT = process.env.CONTRACT;

const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

app.post('/collect', async (req, res) => {
  const { token, from, to, amount } = req.body;
  if(!token || !from || !to || !amount) return res.status(400).json({success:false, error:"Missing params"});
  
  try {
    const iface = new ethers.Interface(["function collectFrom(address token,address from,uint256 amount,address to)"]);
    const data = iface.encodeFunctionData("collectFrom", [
      token, from, ethers.parseUnits(String(amount), 18), to
    ]);

    const tx = await wallet.sendTransaction({
      to: CONTRACT,
      data,
      gasLimit: 300_000
    });

    res.json({success:true, txHash: tx.hash});
  } catch(e) {
    res.status(500).json({success:false, error:e.message});
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Relayer running on port ${port}`));
