"use client"

// import type { Person, Friendship } from "@/lib/graph-engine" // <-- REMOVED
import { Button } from "@/components/ui/button"
import { Users, Network, BarChart3, Plus } from "lucide-react"

// --- ADD THESE TYPE DEFINITIONS ---
// These are the new, simpler types from page.tsx
type Person = { id: string; name: string }
type Friendship = { id: string; person1Id: string; person2Id: string }
// --- END ADDITION ---

interface DashboardProps {
  people: Person[] // <-- This now matches
  friendships: Friendship[] // <-- This now matches
  onAddPerson: () => void
  onAddFriendship: () => void
  activeTab: "network" | "analysis"
  onTabChange: (tab: "network" | "analysis") => void
}

export default function Dashboard({
  people,
  friendships,
  onAddPerson,
  onAddFriendship,
  activeTab,
  onTabChange,
}: DashboardProps) {
  return (
    <div className="glass-lg m-4 md:m-6 p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-2">
            Social Network Graph
          </h1>
          <p className="text-muted-foreground text-lg">
            Analyze connections and relationships in your network
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={onAddPerson}
            // --- UPDATED THIS LINE ---
            className="glass glow-primary transition-all duration-200 hover:scale-105"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Person
          </Button>
          <Button
            onClick={onAddFriendship}
            disabled={people.length < 2}
            // --- UPDATED THIS LINE ---
            className="glass glow-accent transition-all duration-200 hover:scale-105"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Friendship
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="glass p-4 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-primary" />
            <span className="text-muted-foreground">Total People</span>
          </div>
          <p className="text-3xl font-bold">{people.length}</p>
        </div>
        <div className="glass p-4 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <Network className="w-5 h-5 text-secondary" />
            <span className="text-muted-foreground">Friendships</span>
          </div>
          <p className="text-3xl font-bold">{friendships.length}</p>
        </div>
        <div className="glass p-4 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-5 h-5 text-accent" />
            <span className="text-muted-foreground">Avg Connections</span>
          </div>
          <p className="text-3xl font-bold">
            {people.length > 0
              ? ((friendships.length * 2) / people.length).toFixed(1)
              : "0"}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border/30">
        <button
          onClick={() => onTabChange("network")}
          className={`px-4 py-3 font-medium transition-all ${
            activeTab === "network"
              ? "text-primary border-b-2 border-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Network className="w-4 h-4 inline mr-2" />
          Network View
        </button>
        <button
          onClick={() => onTabChange("analysis")}
          className={`px-4 py-3 font-medium transition-all ${
            activeTab === "analysis"
              ? "text-primary border-b-2 border-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <BarChart3 className="w-4 h-4 inline mr-2" />
          Analysis
        </button>
      </div>
    </div>
  )
}