import React, { useState } from 'react';
import { ethers } from 'ethers';
import { Moon, Star, Send, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

// --- CONFIGURATION ---
// PASTE YOUR DEPLOYED CONTRACT ADDRESS HERE
const CONTRACT_ADDRESS = "0x08E2a71153C2a8f107E90C445Dc60433bE221828"; 

const CONTRACT_ABI = [
  "function sayGoodNight() external payable"
];

const App = () => {
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");

  const handleGoodNight = async () => {
    setError("");
    setTxHash("");

    if (!window.ethereum) {
      setError("Please install Coinbase Wallet or MetaMask!");
      return;
    }

    try {
      setLoading(true);

      // 1. Connect to Wallet
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // 2. Check Network (Ensure user is on Base)
      const network = await provider.getNetwork();
      // Chain ID 8453 is Base Mainnet. (Use 84532 if testing on Sepolia)
      if (network.chainId !== 8453n && network.chainId !== 84532n) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x2105' }], // 0x2105 is Hex for 8453 (Base)
          });
        } catch (switchError) {
          setError("Please switch your wallet to the Base Network.");
          setLoading(false);
          return;
        }
      }

      // 3. Prepare Contract
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      // 4. Send Transaction (0.00001 ETH)
      const tx = await contract.sayGoodNight({ 
        value: ethers.parseEther("0.00001") 
      });

      setLoading(false); // Stop loading once user signs
      setTxHash(tx.hash); // Show hash immediately
      
      // Wait for block confirmation
      await tx.wait();
      
    } catch (err) {
      console.error(err);
      // specific error handling for user rejection
      if (err.code === "ACTION_REJECTED") {
        setError("You rejected the transaction.");
      } else {
        setError("Transaction failed. Do you have enough ETH on Base?");
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#050510] flex items-center justify-center font-sans text-white overflow-hidden relative">
      
      {/* --- CSS for Stars (Inline for simplicity) --- */}
      <style>{`
        .star { position: absolute; background: white; border-radius: 50%; }
        @keyframes twinkle { 0%, 100% { opacity: 0.2; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); } }
      `}</style>

      {/* --- Background Stars --- */}
      <div className="absolute inset-0 z-0">
        {[...Array(40)].map((_, i) => (
          <div
            key={i}
            className="star"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 3}px`,
              height: `${Math.random() * 3}px`,
              animation: `twinkle ${Math.random() * 3 + 2}s infinite ease-in-out`
            }}
          />
        ))}
      </div>

      {/* --- Glowing Moon Decor --- */}
      <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-blue-600 rounded-full blur-[100px] opacity-20"></div>

      {/* --- Main Card --- */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="z-10 relative w-full max-w-sm mx-4 bg-[#111122]/80 backdrop-blur-md border border-white/10 rounded-3xl p-8 shadow-2xl"
      >
        <div className="flex flex-col items-center text-center">
          
          <div className="mb-6 relative">
            <div className="absolute inset-0 bg-blue-500 blur-xl opacity-30 rounded-full"></div>
            <Moon size={64} className="text-blue-100 relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
          </div>

          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-200 to-indigo-200 bg-clip-text text-transparent">
            Good Night
          </h1>
          <p className="text-blue-200/50 text-sm mb-8">
            Send a peaceful wish on Base.
          </p>

          {!txHash ? (
            <button
              onClick={handleGoodNight}
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-900/40 font-medium flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Confirm in Wallet..." : (
                <>
                  <span>Send 0.00001 ETH</span>
                  <Send size={16} />
                </>
              )}
            </button>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full bg-green-500/10 border border-green-500/20 rounded-xl p-4 flex flex-col items-center gap-2"
            >
              <CheckCircle className="text-green-400" size={32} />
              <p className="text-green-200 font-medium">Night wish sent!</p>
              <a 
                href={`https://basescan.org/tx/${txHash}`} 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-green-400/70 hover:text-green-400 underline"
              >
                View on BaseScan
              </a>
              <button 
                onClick={() => setTxHash("")}
                className="mt-2 text-xs text-white/40 hover:text-white"
              >
                Send another
              </button>
            </motion.div>
          )}

          {error && (
            <p className="mt-4 text-xs text-red-400 bg-red-900/20 px-3 py-2 rounded-lg border border-red-500/20">
              {error}
            </p>
          )}

        </div>
      </motion.div>
    </div>
  );
};

export default App;