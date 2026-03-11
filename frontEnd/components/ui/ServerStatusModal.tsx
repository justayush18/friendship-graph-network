"use client"

import { useServerStatus } from "../../app/context/ServerStatusContext";// Note the path: ../context
import { AlertCircle } from "lucide-react";

export default function ServerStatusModal() {
    // This component reads from the "brain"
    const { isServerOnline } = useServerStatus();

    // If the server is online, show nothing
    if (isServerOnline) {
        return null;
    }

    // If the server is OFFLINE, show the modal
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="flex items-center gap-4 p-6 rounded-lg bg-red-900 border border-red-500 text-red-300">
                <AlertCircle className="w-10 h-10" />
                <div>
                    <h3 className="font-bold text-xl">Server Offline</h3>
                    <p className="text-sm">Connection to the Java server was lost. Please restart the server.</p>
                </div>
            </div>
        </div>
    );
}