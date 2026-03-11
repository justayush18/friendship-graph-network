"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

// This is the new, simpler type that page.tsx provides
type Person = { id: string; name: string }

interface AddFriendshipModalProps {
  people: Person[] // <-- This now matches
  onAdd: (person1Id: string, person2Id: string) => void
  onClose: () => void
}

export default function AddFriendshipModal({
  people,
  onAdd,
  onClose,
}: AddFriendshipModalProps) {
  const [person1Id, setPerson1Id] = useState("")
  const [person2Id, setPerson2Id] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (person1Id && person2Id && person1Id !== person2Id) {
      onAdd(person1Id, person2Id)
      setPerson1Id("")
      setPerson2Id("")
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-lg w-full max-w-md p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Add Friendship</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Person 1</label>
            <select
              value={person1Id}
              onChange={(e) => setPerson1Id(e.target.value)}
              className="glass-sm w-full px-3 py-2 rounded-md border border-border/30 bg-card/40 text-foreground"
            >
              <option value="">Select a person...</option>
              {/* --- FIX: Add '|| []' to prevent crash if people is undefined --- */}
              {(people || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Person 2</label>
            <select
              value={person2Id}
              onChange={(e) => setPerson2Id(e.target.value)}
              className="glass-sm w-full px-3 py-2 rounded-md border border-border/30 bg-card/40 text-foreground"
            >
              <option value="">Select a person...</option>
              {/* --- FIX: Add '|| []' to prevent crash if people is undefined --- */}
              {(people || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              // --- UPDATED THIS LINE ---
              className="flex-1 bg-transparent transition-all duration-200 hover:scale-105"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!person1Id || !person2Id || person1Id === person2Id}
              // --- UPDATED THIS LINE ---
              className="flex-1 glass glow-primary transition-all duration-200 hover:scale-105"
            >
              Add Friendship
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}