"use client"

// This is your Welcome Page: app/page.tsx

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { AlertCircle, Loader2 } from "lucide-react"

// Import your Orb component
import Orb from "./ui/Orb"
import "./ui/Orb.css" // Import the CSS

// 1. Import the new "brain"
import { useServerStatus } from "./context/ServerStatusContext"

// Server health status
type HealthStatus = "pending" | "online" | "offline"

export default function WelcomePage() {
    const router = useRouter()
    const [status, setStatus] = useState<HealthStatus>("pending")
    
    // 2. Get the function to update the "brain"
    const { setServerOnline } = useServerStatus();

    // 3. This useEffect hook is now updated
    useEffect(() => {
        // We use an async function inside so we can use try/catch
        const checkHealth = async () => {
            try {
                const res = await fetch("http://localhost:8000/health");
                if (res.ok) {
                    setStatus("online");
                    setServerOnline(true); // Tell the "brain" the server is ONLINE
                } else {
                    setStatus("offline");
                    setServerOnline(false); // Tell the "brain" the server is OFFLINE
                }
            } catch (err) {
                console.error("Backend health check failed:", err);
                setStatus("offline");
                setServerOnline(false); // Tell the "brain" the server is OFFLINE
            }
        };
        
        checkHealth();
    }, [setServerOnline]); // Add setServerOnline to the dependency array

    // 2. Handle the "Enter" key press (this logic is unchanged)
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.key === "Enter" && status === "online") {
                router.push("/dashboard") // Go to our social network page
            }
        }
        window.addEventListener("keydown", handleKeyPress)
        return () => window.removeEventListener("keydown", handleKeyPress)
    }, [status, router]) // Re-run if status changes


    // 3. Handle the button click (this logic is unchanged)
    const handleEnterClick = () => {
        if (status === "online") {
            router.push("/dashboard") // Go to our social network page
        }
    }

    return (
        // Main container with black background
        <div className="relative flex flex-col h-[100vh] items-center justify-center bg-black text-slate-50 overflow-hidden">

            {/* Use the Orb as the background */}
            <Orb
                hue={250}
                hoverIntensity={0.5}
                rotateOnHover={true}
            />

            {/* This div holds our content on top of the Orb */}
            <div className="absolute z-10 flex flex-col items-center pointer-events-none">
                <motion.div
                    initial={{ opacity: 0.0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{
                        delay: 0.3,
                        duration: 0.8,
                        ease: "easeInOut",
                    }}
                    className="relative flex flex-col gap-4 items-center justify-center px-4"
                >
                    {/* --- Main Heading (No Glass) --- */}
                    <div className="p-4 md:px-8 md:py-6">
                        <h1 className="text-3xl md:text-7xl font-bold text-white text-center">
                            Social Network Graph
                        </h1>
                    </div>

                    {/* --- Subtitle (No Glass) --- */}
                    <div className="p-3 md:px-6 md:py-4 mt-2">
                        <h2 className="font-extralight text-base md:text-3xl text-neutral-200 text-center">
                            A JAVA and DSA Project
                        </h2>
                    </div>


                    {/* --- Project Details (No Glass) --- */}
                    <div className="text-center text-neutral-300 mt-2 p-3">

                        {/* Faculty Guide */}
                        <div className="mb-4">
                            <h3 className="text-lg font-semibold text-white">
                                Under the guidance of
                            </h3>
                            {/* --- NAMES FILLED IN --- */}
                            <div className="flex flex-col items-center gap-1 text-md text-neutral-300">
                                <p>Dr. M N Nachappa</p>
                                <p>Professor V. Haripriya</p>
                            </div>
                        </div>

                        {/* Team Members */}
                        <div>
                            <h3 className="text-lg font-semibold text-white">Project By</h3>
                            {/* --- NAMES FILLED IN --- */}
                            <div className="flex justify-center gap-4 md:gap-8 mt-2 text-md text-neutral-300">
                                <p>Ayush Solanki</p>
                                <p>Dixit Kachhadiya</p>
                                <p>Prince Vasoya</p>
                            </div>
                        </div>

                    </div>
                    {/* --- END of new section --- */}

                    <div className="h-20 mt-8"> {/* This holds the button/error */}

                        {/* 1. Pending (Checking server...) */}
                        {status === "pending" && (
                            <div className="flex items-center gap-2 text-lg text-neutral-400">
                                <Loader2 className="w-6 h-6 animate-spin" />
                                Connecting to server...
                            </div>
                        )}

                        {/* 2. Offline (Server is down) */}
                        {/* This will now also trigger the global pop-up! */}
                        {status === "offline" && (
                            <div className="flex items-center gap-3 p-4 rounded-lg bg-red-900/50 border border-red-500 text-red-300">
                                <AlertCircle className="w-8 h-8" />
                                <div>
                                    <h3 className="font-bold text-lg">Server Offline</h3>
                                    <p className="text-sm">Please start the Java server to continue.</p>
                                </div>
                            </div>
                        )}

                        {/* 3. Online (Server is running) --- GLASS BUTTON --- */}
                        {status === "online" && (
                            <button
                                onClick={handleEnterClick}
                                // --- FIX: Add pointer-events-auto ---
                                className="bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full w-fit px-6 py-3 font-medium text-lg hover:scale-105 hover:bg-white/20 transform transition-all duration-200 pointer-events-auto"
                            >
                                ENTER to Start
                            </button>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    )
}