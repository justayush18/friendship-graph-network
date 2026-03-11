"use client"

import { useState } from "react"
// --- We've removed SocialNetworkGraph and will define our own types ---
import { Button } from "@/components/ui/button"
import { Users, Route, Share2 } from "lucide-react"

// --- 1. UPDATE THIS TYPE TO INCLUDE 'joinedAt' ---
type Person = { id: string; name: string; joinedAt: number }
type Friendship = { id: string; person1Id: string; person2Id: string }

interface AnalysisPanelProps {
  people: Person[]
  friendships: Friendship[] 
}

// --- Define your Java Server URL ---
const API_URL = "http://localhost:8000"

export default function AnalysisPanel({
  people,
  friendships,
}: AnalysisPanelProps) {
  const [selectedPerson1, setSelectedPerson1] = useState("")
  const [selectedPerson2, setSelectedPerson2] = useState("")
  const [mutualFriends, setMutualFriends] = useState<Person[]>([])
  const [shortestPath, setShortestPath] = useState<string[]>([])
  const [showMutual, setShowMutual] = useState(false)
  const [showPath, setShowPath] = useState(false)

  // --- REWRITTEN: handleFindMutual now calls the API ---
  const handleFindMutual = async () => {
    if (selectedPerson1 && selectedPerson2) {
      try {
        const response = await fetch(
          `${API_URL}/mutualFriends?u1=${selectedPerson1}&u2=${selectedPerson2}`,
        )
        if (!response.ok) {
          console.error("Failed to fetch mutual friends")
          return
        }
        // The API returns a list of names: string[]
        const mutualNames: string[] = await response.json()

        // We need to convert the names back into Person objects
        const mutualPeople = mutualNames
          .map((name) => people.find((p) => p.name === name))
          .filter(Boolean) as Person[] // filter(Boolean) removes any undefined

        setMutualFriends(mutualPeople)
        setShowMutual(true)
      } catch (error) {
        console.error("Error connecting to server:", error)
      }
    }
  }

  // --- REWRITTEN: handleFindPath now calls the API ---
  const handleFindPath = async () => {
    if (selectedPerson1 && selectedPerson2) {
      try {
        const response = await fetch(
          `${API_URL}/shortestPath?from=${selectedPerson1}&to=${selectedPerson2}`,
        )
        if (!response.ok) {
          console.error("Failed to fetch shortest path")
          return
        }
        // The API returns a list of names/IDs: string[]
        const path: string[] = await response.json()
        setShortestPath(path)
        setShowPath(true)
      } catch (error) {
        console.error("Error connecting to server:", error)
      }
    }
  }

  const person1 = people.find((p) => p.id === selectedPerson1)
  const person2 = people.find((p) => p.id === selectedPerson2)
  const pathPeople = shortestPath.map((id) => people.find((p) => p.id === id))

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Analysis Tools */}
      <div className="glass-lg p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-6">Network Analysis</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mutual Friends */}
          <div className="glass p-6 rounded-lg">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Find Mutual Friends</h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2">Person 1</label>
                <select
                  value={selectedPerson1}
                  onChange={(e) => {
                    setSelectedPerson1(e.target.value)
                    setShowMutual(false) // Hide results on new selection
                    setShowPath(false)
                  }}
                  className="glass-sm w-full px-3 py-2 rounded-md border border-border/30 bg-card/40 text-foreground"
                >
                  <option value="">Select a person...</option>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Person 2</label>
                <select
                  value={selectedPerson2}
                  onChange={(e) => {
                    setSelectedPerson2(e.target.value)
                    setShowMutual(false) // Hide results on new selection
                    setShowPath(false)
                  }}
                  className="glass-sm w-full px-3 py-2 rounded-md border border-border/30 bg-card/40 text-foreground"
                >
                  <option value="">Select a person...</option>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                onClick={handleFindMutual}
                disabled={
                  !selectedPerson1 ||
                  !selectedPerson2 ||
                  selectedPerson1 === selectedPerson2
                }
                // --- UPDATED THIS LINE ---
                className="w-full glass glow-primary transition-all duration-200 hover:scale-105"
              >
                Find Mutual Friends
              </Button>

              {showMutual && (
                <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/30">
                  <p className="text-sm font-medium mb-2">
                    Mutual friends between {person1?.name} and {person2?.name}:
                  </p>
                  {mutualFriends.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No mutual friends
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {mutualFriends.map((friend) => (
                        <span
                          key={friend.id}
                          className="text-xs bg-primary/30 text-primary px-2 py-1 rounded"
                        >
                          {friend.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Shortest Path */}
          <div className="glass p-6 rounded-lg">
            <div className="flex items-center gap-2 mb-4">
              <Route className="w-5 h-5 text-secondary" />
              <h3 className="text-lg font-semibold">Shortest Connection Path</h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-2">From</label>
                <select
                  value={selectedPerson1}
                  onChange={(e) => {
                    setSelectedPerson1(e.target.value)
                    setShowMutual(false)
                    setShowPath(false) // Hide results on new selection
                  }}
                  className="glass-sm w-full px-3 py-2 rounded-md border border-border/30 bg-card/40 text-foreground"
                >
                  <option value="">Select a person...</option>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">To</label>
                <select
                  value={selectedPerson2}
                  onChange={(e) => {
                    setSelectedPerson2(e.target.value)
                    setShowMutual(false)
                    setShowPath(false) // Hide results on new selection
                  }}
                  className="glass-sm w-full px-3 py-2 rounded-md border border-border/30 bg-card/40 text-foreground"
                >
                  <option value="">Select a person...</option>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                onClick={handleFindPath}
                disabled={
                  !selectedPerson1 ||
                  !selectedPerson2 ||
                  selectedPerson1 === selectedPerson2
                }
                // --- UPDATED THIS LINE ---
                className="w-full glass glow-secondary transition-all duration-200 hover:scale-105"
              >
                Find Path
              </Button>

              {showPath && (
                <div className="mt-4 p-4 bg-secondary/10 rounded-lg border border-secondary/30">
                  <p className="text-sm font-medium mb-2">
                    Path from {person1?.name} to {person2?.name}:
                  </p>
                  {shortestPath.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No path found
                    </p>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      {pathPeople.map((person, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-xs bg-secondary/30 text-secondary px-2 py-1 rounded">
                            {person?.name}
                          </span>
                          {idx < pathPeople.length - 1 && (
                            <Share2 className="w-3 h-3 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    Distance: {shortestPath.length > 0 ? shortestPath.length - 1 : 0}{" "}
                    connection
                    {shortestPath.length - 1 !== 1 ? "s" : ""}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Network Statistics */}
      <div className="glass-lg p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-6">Network Statistics</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {people.map((person) => {
            const friendsCount = friendships.filter(
              (f) => f.person1Id === person.id || f.person2Id === person.id,
            ).length

            return (
              <div key={person.id} className="glass p-4 rounded-lg">
                <h3 className="font-semibold mb-3">{person.name}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Direct Connections:
                    </span>
                    <span className="font-medium">{friendsCount}</span>
                  </div>

                  {/* --- 2. ADD THIS SECTION BACK IN --- */}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Joined:</span>
                    {/* Format the timestamp to a readable date string */}
                    <span className="font-medium">
                      {new Date(person.joinedAt).toLocaleDateString()}
                    </span>
                  </div>
                  {/* --- END OF FIX --- */}

                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}