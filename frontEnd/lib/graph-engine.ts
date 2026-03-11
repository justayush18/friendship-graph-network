// Core Graph Data Structure and Algorithms
export interface Person {
  id: string
  name: string
  addedAt: Date
}

export interface Friendship {
  id: string
  person1Id: string
  person2Id: string
  createdAt: Date
}

export class SocialNetworkGraph {
  private people: Map<string, Person> = new Map()
  private friendships: Map<string, Friendship> = new Map()
  private adjacencyList: Map<string, Set<string>> = new Map()

  addPerson(name: string): Person {
    const id = `person_${Date.now()}_${Math.random()}`
    const person: Person = { id, name, addedAt: new Date() }
    this.people.set(id, person)
    this.adjacencyList.set(id, new Set())
    return person
  }

  removePerson(personId: string): boolean {
    if (!this.people.has(personId)) return false

    // Remove all friendships involving this person
    const friendshipIds = Array.from(this.friendships.entries())
      .filter(([_, f]) => f.person1Id === personId || f.person2Id === personId)
      .map(([id]) => id)

    friendshipIds.forEach((id) => this.friendships.delete(id))

    // Remove from adjacency list
    const friends = this.adjacencyList.get(personId) || new Set()
    friends.forEach((friendId) => {
      this.adjacencyList.get(friendId)?.delete(personId)
    })

    this.adjacencyList.delete(personId)
    this.people.delete(personId)
    return true
  }

  addFriendship(person1Id: string, person2Id: string): Friendship | null {
    if (!this.people.has(person1Id) || !this.people.has(person2Id)) {
      return null
    }
    if (person1Id === person2Id) return null

    // Check if friendship already exists
    const existing = Array.from(this.friendships.values()).find(
      (f) =>
        (f.person1Id === person1Id && f.person2Id === person2Id) ||
        (f.person1Id === person2Id && f.person2Id === person1Id),
    )
    if (existing) return null

    const id = `friendship_${Date.now()}_${Math.random()}`
    const friendship: Friendship = { id, person1Id, person2Id, createdAt: new Date() }

    this.friendships.set(id, friendship)
    this.adjacencyList.get(person1Id)?.add(person2Id)
    this.adjacencyList.get(person2Id)?.add(person1Id)

    return friendship
  }

  removeFriendship(friendshipId: string): boolean {
    const friendship = this.friendships.get(friendshipId)
    if (!friendship) return false

    this.adjacencyList.get(friendship.person1Id)?.delete(friendship.person2Id)
    this.adjacencyList.get(friendship.person2Id)?.delete(friendship.person1Id)
    this.friendships.delete(friendshipId)
    return true
  }

  getPeople(): Person[] {
    return Array.from(this.people.values())
  }

  getFriendships(): Friendship[] {
    return Array.from(this.friendships.values())
  }

  getPerson(personId: string): Person | undefined {
    return this.people.get(personId)
  }

  getFriendship(friendshipId: string): Friendship | undefined {
    return this.friendships.get(friendshipId)
  }

  getFriends(personId: string): Person[] {
    const friendIds = this.adjacencyList.get(personId) || new Set()
    return Array.from(friendIds)
      .map((id) => this.people.get(id)!)
      .filter(Boolean)
  }

  getFriendCount(personId: string): number {
    return (this.adjacencyList.get(personId) || new Set()).size
  }

  getMutualFriends(person1Id: string, person2Id: string): Person[] {
    const friends1 = this.adjacencyList.get(person1Id) || new Set()
    const friends2 = this.adjacencyList.get(person2Id) || new Set()
    const mutual = new Set([...friends1].filter((id) => friends2.has(id)))
    return Array.from(mutual)
      .map((id) => this.people.get(id)!)
      .filter(Boolean)
  }

  shortestPath(startId: string, endId: string): string[] {
    if (!this.people.has(startId) || !this.people.has(endId)) return []
    if (startId === endId) return [startId]

    const queue: string[] = [startId]
    const visited = new Set<string>([startId])
    const parent = new Map<string, string>()

    while (queue.length > 0) {
      const current = queue.shift()!
      if (current === endId) {
        const path: string[] = []
        let node: string | undefined = endId
        while (node !== undefined) {
          path.unshift(node)
          node = parent.get(node)
        }
        return path
      }

      const neighbors = this.adjacencyList.get(current) || new Set()
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor)
          parent.set(neighbor, current)
          queue.push(neighbor)
        }
      }
    }
    return []
  }

  getShortestPathPeople(startId: string, endId: string): Person[] {
    const pathIds = this.shortestPath(startId, endId)
    return pathIds.map((id) => this.people.get(id)!).filter(Boolean)
  }

  isConnected(): boolean {
    if (this.people.size === 0) return true
    if (this.people.size === 1) return true

    const visited = new Set<string>()
    const stack = [this.people.keys().next().value]

    while (stack.length > 0) {
      const current = stack.pop()!
      if (visited.has(current)) continue
      visited.add(current)

      const neighbors = this.adjacencyList.get(current) || new Set()
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          stack.push(neighbor)
        }
      }
    }

    return visited.size === this.people.size
  }

  getConnectedComponents(): Person[][] {
    const visited = new Set<string>()
    const components: Person[][] = []

    for (const personId of this.people.keys()) {
      if (!visited.has(personId)) {
        const component: Person[] = []
        const stack = [personId]

        while (stack.length > 0) {
          const current = stack.pop()!
          if (visited.has(current)) continue
          visited.add(current)
          component.push(this.people.get(current)!)

          const neighbors = this.adjacencyList.get(current) || new Set()
          for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
              stack.push(neighbor)
            }
          }
        }

        components.push(component)
      }
    }

    return components
  }

  getMostConnectedPeople(limit = 5): Array<{ person: Person; connectionCount: number }> {
    return this.getPeople()
      .map((person) => ({
        person,
        connectionCount: this.getFriendCount(person.id),
      }))
      .sort((a, b) => b.connectionCount - a.connectionCount)
      .slice(0, limit)
  }

  getNetworkStats() {
    return {
      totalPeople: this.people.size,
      totalFriendships: this.friendships.size,
      isConnected: this.isConnected(),
      averageConnections: this.people.size > 0 ? (this.friendships.size * 2) / this.people.size : 0,
      connectedComponents: this.getConnectedComponents().length,
    }
  }

  /**
   * Add a person by name (Java-style interface)
   * Auto-generates ID internally
   */
  addPersonByName(personName: string): Person {
    return this.addPerson(personName)
  }

  /**
   * Add a friendship between two people by name (Java-style interface)
   * Automatically creates missing people if they don't exist
   */
  addFriendshipByName(personAName: string, personBName: string): Friendship | null {
    // Find or create person A
    let personA = this.findPersonByName(personAName)
    if (!personA) {
      personA = this.addPerson(personAName)
    }

    // Find or create person B
    let personB = this.findPersonByName(personBName)
    if (!personB) {
      personB = this.addPerson(personBName)
    }

    return this.addFriendship(personA.id, personB.id)
  }

  /**
   * Find a person by name
   */
  findPersonByName(name: string): Person | undefined {
    return Array.from(this.people.values()).find((p) => p.name === name)
  }

  /**
   * Find mutual friends between two people by name (Java-style interface)
   */
  findMutualFriendsByName(firstName: string, secondName: string): Person[] {
    const person1 = this.findPersonByName(firstName)
    const person2 = this.findPersonByName(secondName)

    if (!person1 || !person2) return []

    return this.getMutualFriends(person1.id, person2.id)
  }

  /**
   * Find shortest path between two people by name (Java-style interface)
   * Returns array of Person objects representing the path
   */
  shortestPathByName(sourceUserName: string, targetUserName: string): Person[] {
    const sourcePerson = this.findPersonByName(sourceUserName)
    const targetPerson = this.findPersonByName(targetUserName)

    if (!sourcePerson || !targetPerson) return []

    return this.getShortestPathPeople(sourcePerson.id, targetPerson.id)
  }

  /**
   * Display the network as an adjacency list (Java-style interface)
   * Returns a map of person names to their friend names
   */
  displayNetwork(): Map<string, string[]> {
    const networkMap = new Map<string, string[]>()

    for (const [personId, friendIds] of this.adjacencyList.entries()) {
      const person = this.people.get(personId)
      if (person) {
        const friendNames = Array.from(friendIds)
          .map((id) => this.people.get(id)?.name)
          .filter(Boolean) as string[]
        networkMap.set(person.name, friendNames)
      }
    }

    return networkMap
  }

  /**
   * Remove a person by name (Java-style interface)
   * Also removes all their friendships
   */
  removePersonByName(personName: string): boolean {
    const person = this.findPersonByName(personName)
    if (!person) return false
    return this.removePerson(person.id)
  }

  /**
   * Remove a friendship between two people by name (Java-style interface)
   */
  removeFriendshipByName(personAName: string, personBName: string): boolean {
    const personA = this.findPersonByName(personAName)
    const personB = this.findPersonByName(personBName)

    if (!personA || !personB) return false

    // Find the friendship between these two people
    const friendship = Array.from(this.friendships.values()).find(
      (f) =>
        (f.person1Id === personA.id && f.person2Id === personB.id) ||
        (f.person1Id === personB.id && f.person2Id === personA.id),
    )

    if (!friendship) return false

    return this.removeFriendship(friendship.id)
  }
}
