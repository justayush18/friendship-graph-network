"use client"

// --- We've removed the SocialNetworkGraph import ---
import { Users, Link2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

// --- RE-DEFINE TYPES (since graph-engine is removed) ---
type Person = { id: string; name: string }
type Friendship = { id: string; person1Id: string; person2Id: string }

interface NetworkVisualizationProps {
  people: Person[]
  friendships: Friendship[]
  // graph: SocialNetworkGraph // <-- REMOVED
  onRemovePerson?: (personId: string) => void
  onRemoveFriendship?: (friendshipId: string) => void
}

export default function NetworkVisualization({
  people,
  friendships,
  // graph, // <-- REMOVED
  onRemovePerson,
  onRemoveFriendship,
}: NetworkVisualizationProps) {
  // const stats = graph.getNetworkStats() // <-- REMOVED

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Network Status */}
      <div className="glass-lg p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-6">Network Status</h2>

        {/* --- ADJUSTED: Set to 1 column since 'isConnected' is removed --- */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
          {/* --- 'isConnected' Card Removed ---
             This card was removed because `stats.isConnected` came from the local graph.
             To add this back, you would need to:
             1. Add a new endpoint to your SocialNetworkServer.java (e.g., /isConnected)
             2. Call that endpoint here using fetch() and store the result in a useState.
          ---
          <div className="glass p-6 rounded-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Network Status</p>
                <p className="text-2xl font-bold">{stats.isConnected ? "✓ Connected" : "✗ Disconnected"}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.isConnected ? "All people are connected through friendships" : "Network has isolated groups"}
            </p>
          </div>
          --- END OF REMOVED CARD --- */}

          {/* This Network Density card works fine with props */}
          <div className="glass p-6 rounded-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center">
                <Link2 className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Network Density</p>
                <p className="text-2xl font-bold">
                  {people.length > 1
                    ? (
                        ((friendships.length * 2) /
                          (people.length * (people.length - 1))) *
                        100
                      ).toFixed(1)
                    : "0"}
                  %
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Percentage of possible connections
            </p>
          </div>
        </div>
      </div>

      {/* People List */}
      <div className="glass-lg p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-6">People in Network</h2>

        {people.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No people added yet. Start by adding a person to your network.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {people.map((person) => {
              // const friends = graph.getFriends(person.id) // <-- REMOVED

              // --- REWRITTEN: Calculate friends from props ---
              const friendIds = new Set<string>()
              for (const f of friendships) {
                if (f.person1Id === person.id) {
                  friendIds.add(f.person2Id)
                } else if (f.person2Id === person.id) {
                  friendIds.add(f.person1Id)
                }
              }
              const friends = Array.from(friendIds)
                .map((id) => people.find((p) => p.id === id))
                .filter(Boolean) as Person[] // filter Boolean removes undefined
              // --- END REWRITE ---

              return (
                <div
                  key={person.id}
                  className="glass p-4 rounded-lg hover:bg-card/60 transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-lg">{person.name}</h3>
                    {onRemovePerson && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemovePerson(person.id)}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>
                      {friends.length} friend{friends.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  {friends.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border/30">
                      <p className="text-xs text-muted-foreground mb-2">
                        Connected to:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {friends.map((friend) => (
                          <span
                            key={friend.id}
                            className="text-xs bg-primary/20 text-primary px-2 py-1 rounded"
                          >
                            {friend.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Friendships List */}
      {friendships.length > 0 && (
        <div className="glass-lg p-6 md:p-8">
          <h2 className="text-2xl font-bold mb-6">All Friendships</h2>

          <div className="space-y-3">
            {friendships.map((friendship) => {
              const person1 = people.find((p) => p.id === friendship.person1Id)
              const person2 = people.find((p) => p.id === friendship.person2Id)

              return (
                <div
                  key={friendship.id}
                  className="glass p-4 rounded-lg flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{person1?.name}</span>
                    <Link2 className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">{person2?.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* --- REMOVED: We don't have createdAt from the API ---
                    <span className="text-xs text-muted-foreground">
                      {new Date(friendship.createdAt).toLocaleDateString()}
                    </span>
                    */}
                    {onRemoveFriendship && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveFriendship(friendship.id)}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}