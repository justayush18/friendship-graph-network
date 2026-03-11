"use client"

import { useState, useCallback, useEffect } from "react"
import { useServerStatus } from "../context/ServerStatusContext"; 

// --- 1. UPDATE THE PERSON TYPE ---
export type Person = { id: string; name: string; joinedAt: number } // Added joinedAt
export type Friendship = { id: string; person1Id: string; person2Id: string }

import Dashboard from "@/components/dashboard"
import AddPersonModal from "@/components/add-person-modal"
import AddFriendshipModal from "@/components/add-friendship-modal"
import NetworkVisualization from "@/components/network-visualization"
import AnalysisPanel from "@/components/analysis-panel"

const API_URL = "http://localhost:8000"

export default function Home() {
  const [people, setPeople] = useState<Person[]>([])
  const [friendships, setFriendships] = useState<Friendship[]>([])
  const [activeTab, setActiveTab] = useState<"network" | "analysis">("network")
  const [showAddPerson, setShowAddPerson] = useState(false)
  const [showAddFriendship, setShowAddFriendship] = useState(false)

  const { setServerOnline } = useServerStatus();

  // --- 2. fetchNetwork is FULLY UPDATED to read the date ---
  const fetchNetwork = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/getNetwork`)
      if (!response.ok) {
        console.error("Server responded with an error:", response.status)
        setServerOnline(false); 
        return;
      }
      
      const adjMap: Record<string, { joinedAt: number, friends: string[] }> = await response.json()
      setServerOnline(true); 

      const newPeople: Person[] = Object.keys(adjMap).map((name) => ({
        id: name,
        name: name,
        joinedAt: adjMap[name].joinedAt 
      }))

      const newFriendships: Friendship[] = []
      const addedFriendships = new Set<string>() 

      for (const [personName, data] of Object.entries(adjMap)) {
        const friendsList = data.friends; 
        for (const friendName of friendsList) { 
          const id = [personName, friendName].sort().join("-")
          if (!addedFriendships.has(id)) {
            newFriendships.push({
              id: id,
              person1Id: personName,
              person2Id: friendName,
            })
            addedFriendships.add(id)
          }
        }
      }

      setPeople(newPeople)
      setFriendships(newFriendships)
    } catch (error) {
      console.error(
        "Failed to connect to the Java server. Is it running?",
        error,
      )
      setServerOnline(false); 
    }
  }, [setServerOnline]) 

  useEffect(() => {
    fetchNetwork()
  }, [fetchNetwork]) 

  // --- (All other functions are clean, no loading) ---

  const handleAddPerson = useCallback(
    async (name: string) => {
      try {
        const response = await fetch(`${API_URL}/addPerson`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name }),
        })

        if (response.ok) {
          setShowAddPerson(false)
          setServerOnline(true); 
          await fetchNetwork() 
        } else {
          console.error("Failed to add person")
          setServerOnline(false); // <-- FIX: Removed "Replace"
        }
      } catch (error) {
        console.error("Error connecting to server:", error)
        setServerOnline(false); 
      }
    },
    [fetchNetwork, setServerOnline], 
  )

  const handleAddFriendship = useCallback(
    async (person1Id: string, person2Id: string) => {
      try {
        const response = await fetch(`${API_URL}/addFriendship`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ a: person1Id, b: person2Id }),
        })

        if (response.ok) {
          setShowAddFriendship(false)
          setServerOnline(true); 
          await fetchNetwork() 
        } else {
          console.error("Failed to add friendship")
          setServerOnline(false); 
        }
      } catch (error) {
        console.error("Error connecting to server:", error)
        setServerOnline(false); 
      }
    },
    [fetchNetwork, setServerOnline], 
  )

  const handleRemovePerson = useCallback(
    async (personId: string) => {
      if (!window.confirm(`Are you sure you want to remove ${personId}? This will also remove all their friendships.`)) {
        return
      }

      try {
        const response = await fetch(`${API_URL}/removePerson`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: personId }),
        })

        if (response.ok) {
          setServerOnline(true); 
          await fetchNetwork() 
        } else {
          console.error("Failed to remove person")
          setServerOnline(false); 
        }
      } catch (error) {
        console.error("Error connecting to server:", error)
        setServerOnline(false); 
      }
    },
    [fetchNetwork, setServerOnline], 
  )

  const handleRemoveFriendship = useCallback(
    async (friendshipId: string) => {
      const [person1Id, person2Id] = friendshipId.split("-")
      
      if (!window.confirm(`Are you sure you want to remove the friendship between ${person1Id} and ${person2Id}?`)) {
        return
      }
      
      try {
        const response = await fetch(`${API_URL}/removeFriendship`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ a: person1Id, b: person2Id }), 
        })

        if (response.ok) {
          setServerOnline(true); 
          await fetchNetwork() 
        } else {
          console.error("Failed to remove friendship")
          setServerOnline(false); 
        }
      } catch (error) {
        console.error("Error connecting to server:", error)
        setServerOnline(false); 
      }
    },
    [fetchNetwork, setServerOnline], 
  )

  return (
    <main className="min-h-screen bg-background">
      <Dashboard
        people={people}
        friendships={friendships}
        onAddPerson={() => setShowAddPerson(true)}
        onAddFriendship={() => setShowAddFriendship(true)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === "network" && (
        <NetworkVisualization
          people={people}
          friendships={friendships}
          onRemovePerson={handleRemovePerson}
          onRemoveFriendship={handleRemoveFriendship}
          // --- FIX: REMOVED ALL LOADING PROPS ---
        />
      )}

      {activeTab === "analysis" && (
        <AnalysisPanel
          people={people}
          friendships={friendships}
        />
      )}

      {/* --- FIX: REMOVED isLoading PROP --- */}
      {showAddPerson && (
        <AddPersonModal 
          onAdd={handleAddPerson} 
          onClose={() => setShowAddPerson(false)} 
        />
      )}

      {/* --- FIX: REMOVED isLoading PROP --- */}
      {showAddFriendship && (
        <AddFriendshipModal
          people={people}
          onAdd={handleAddFriendship}
          onClose={() => setShowAddFriendship(false)}
        />
      )}
    </main>
  )
}