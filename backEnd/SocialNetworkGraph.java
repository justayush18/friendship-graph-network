
import java.util.*;

public class SocialNetworkGraph {

    private final HashMap<String, List<String>> adjacencyMap = new HashMap<>();
    private final Scanner scanner = new Scanner(System.in);

    public static void main(String[] args) {
        SocialNetworkGraph network = new SocialNetworkGraph();
        network.seedExampleData();
        network.runMenu();
    }

    private void seedExampleData() {
        addPerson("Ayush");
        addPerson("Dixit");
        addPerson("Prince");
        addPerson("Uday");
        addPerson("Om");
        addFriendship("Ayush", "Dixit");
        addFriendship("Ayush", "Prince");
        addFriendship("Dixit", "Uday");
        addFriendship("Prince", "Om");
    }

    private void runMenu() {
        label:
        while (true) {
            System.out.println("\nSocial Network - Menu");
            System.out.println("1. Add Person");
            System.out.println("2. Add Friendship");
            System.out.println("3. Display Network");
            System.out.println("4. Find Mutual Friends");
            System.out.println("5. Shortest Connection Path");
            System.out.println("6. Check if Network is Connected");
            System.out.println("7. Remove Person");
            System.out.println("8. Remove Friendship");
            System.out.println("0. Exit");
            System.out.print("Enter choice: ");
            String choice = scanner.nextLine().trim();
            switch (choice) {
                case "1":
                    System.out.print("Enter person name to add: ");
                    String personName = scanner.nextLine().trim();
                    addPerson(personName);
                    break;
                case "2":
                    System.out.print("Enter first person name: ");
                    String personA = scanner.nextLine().trim();
                    System.out.print("Enter second person name: ");
                    String personB = scanner.nextLine().trim();
                    addFriendship(personA, personB);
                    break;
                case "3":
                    displayNetwork();
                    break;
                case "4":
                    System.out.print("Enter first person name: ");
                    String first = scanner.nextLine().trim();
                    System.out.print("Enter second person name: ");
                    String second = scanner.nextLine().trim();
                    List<String> mutual = findMutualFriends(first, second);
                    if (mutual.isEmpty()) {
                        System.out.println("No mutual friends found.");
                    } else {
                        System.out.println("Mutual friends: " + mutual);
                    }
                    break;
                case "5":
                    System.out.print("Enter source user: ");
                    String sourceUser = scanner.nextLine().trim();
                    System.out.print("Enter target user: ");
                    String targetUser = scanner.nextLine().trim();
                    List<String> path = shortestPath(sourceUser, targetUser);
                    if (path.isEmpty()) {
                        System.out.println("No connection path found.");
                    } else {
                        System.out.println("Shortest path (" + (path.size() - 1) + " Connection require): " + path);
                        if ((path.size() - 1) == 1) {
                            System.out.println(sourceUser + " can directly contact with " + targetUser);
                        }
                        System.out.println(sourceUser + " require " + (path.size() - 1) + " connection to reach " + targetUser);
                    }
                    break;
                case "6":
                    boolean connected = isConnected();
                    if (connected) {
                        System.out.println("Network is connected (every person can reach every other person).");
                    } else {
                        System.out.println("Network is NOT connected(Every one is not connected...)");
                    }
                    break;
                case "7":
                    System.out.print("Enter person name to remove: ");
                    String removePerson = scanner.nextLine().trim();
                    removePerson(removePerson);
                    break;
                case "8":
                    System.out.print("Enter first person name: ");
                    String rA = scanner.nextLine().trim();
                    System.out.print("Enter second person name: ");
                    String rB = scanner.nextLine().trim();
                    removeFriendship(rA, rB);
                    break;
                case "0":
                    System.out.println("Exiting...");
                    break label;
                default:
                    System.out.println("Invalid choice. Try again.");
                    break;
            }
        }
    }

    private void addPerson(String personName) {
        if (personName.isEmpty()) {
            System.out.println("Name cannot be empty.");
            return;
        }
        if (!adjacencyMap.containsKey(personName)) {
            adjacencyMap.put(personName, new ArrayList<>());
            System.out.println(personName + " added to the network.");
        } else {
            System.out.println(personName + " already exists in the network.");
        }
    }

    private void addFriendship(String personA, String personB) {
        if (personA.equals(personB)) {
            System.out.println("Cannot add friendship to the same person.");
            return;
        }
        if (!adjacencyMap.containsKey(personA)) {
            System.out.println(personA + " does not exist. Adding automatically.");
            addPerson(personA);
        }
        if (!adjacencyMap.containsKey(personB)) {
            System.out.println(personB + " does not exist. Adding automatically.");
            addPerson(personB);
        }
        List<String> friendListA = adjacencyMap.get(personA);
        List<String> friendListB = adjacencyMap.get(personB);
        if (!friendListA.contains(personB)) {
            friendListA.add(personB);
        }
        if (!friendListB.contains(personA)) {
            friendListB.add(personA);
        }
        System.out.println("Friendship added between " + personA + " and " + personB + ".");
    }

    private void displayNetwork() {
        if (adjacencyMap.isEmpty()) {
            System.out.println("Network is empty.");
            return;
        }
        System.out.println("\nNetwork adjacency list:");
        for (Map.Entry<String, List<String>> entry : adjacencyMap.entrySet()) {
            System.out.println(entry.getKey() + " -> " + entry.getValue());
        }
    }

    private List<String> findMutualFriends(String first, String second) {
        List<String> result = new ArrayList<>();
        if (!adjacencyMap.containsKey(first) || !adjacencyMap.containsKey(second)) {
            return result;
        }
        Set<String> setA = new HashSet<>(adjacencyMap.get(first));
        for (String friend : adjacencyMap.get(second)) {
            if (setA.contains(friend)) {
                result.add(friend);
            }
        }
        return result;
    }

    private List<String> shortestPath(String sourceUser, String targetUser) {
        List<String> empty = new ArrayList<>();
        if (!adjacencyMap.containsKey(sourceUser) || !adjacencyMap.containsKey(targetUser)) {
            return empty;
        }
        Queue<String> queue = new LinkedList<>();
        HashSet<String> visitedSet = new HashSet<>();
        HashMap<String, String> predecessorMap = new HashMap<>();
        queue.add(sourceUser);
        visitedSet.add(sourceUser);
        boolean found = false;
        while (!queue.isEmpty()) {
            String current = queue.poll();
            if (current.equals(targetUser)) {
                found = true;
                break;
            }
            for (String neighbor : adjacencyMap.getOrDefault(current, new ArrayList<>())) {
                if (!visitedSet.contains(neighbor)) {
                    visitedSet.add(neighbor);
                    predecessorMap.put(neighbor, current);
                    queue.add(neighbor);
                }
            }
        }
        if (!found) {
            return empty;
        }
        LinkedList<String> path = new LinkedList<>();
        String step = targetUser;
        while (step != null) {
            path.addFirst(step);
            step = predecessorMap.get(step);
            if (step != null && step.equals(sourceUser) && !path.getFirst().equals(sourceUser)) {
                path.addFirst(sourceUser);
                break;
            }
        }
        if (!path.getFirst().equals(sourceUser)) {
            path.addFirst(sourceUser);
        }
        return path;
    }

    private boolean isConnected() {
        if (adjacencyMap.isEmpty()) {
            return true;
        }
        Iterator<String> it = adjacencyMap.keySet().iterator();
        if (!it.hasNext()) {
            return true;
        }
        String start = it.next();
        Set<String> visited = new HashSet<>();
        Stack<String> stack = new Stack<>();
        stack.push(start);
        visited.add(start);
        while (!stack.isEmpty()) {
            String node = stack.pop();
            for (String neighbor : adjacencyMap.getOrDefault(node, new ArrayList<>())) {
                if (!visited.contains(neighbor)) {
                    visited.add(neighbor);
                    stack.push(neighbor);
                }
            }
        }
        return visited.size() == adjacencyMap.size();
    }

    private void removePerson(String personName) {
        if (!adjacencyMap.containsKey(personName)) {
            System.out.println(personName + " does not exist in the network.");
            return;
        }

        // Remove this person from all friends' lists
        for (String friend : adjacencyMap.get(personName)) {
            adjacencyMap.get(friend).remove(personName);
        }

        // Remove the person completely
        adjacencyMap.remove(personName);
        System.out.println(personName + " has been removed from the network.");
    }

    private void removeFriendship(String personA, String personB) {
        if (!adjacencyMap.containsKey(personA) || !adjacencyMap.containsKey(personB)) {
            System.out.println("One or both persons do not exist in the network.");
            return;
        }

        boolean removedA = adjacencyMap.get(personA).remove(personB);
        boolean removedB = adjacencyMap.get(personB).remove(personA);

        if (removedA || removedB) {
            System.out.println("Friendship removed between " + personA + " and " + personB + ".");
        } else {
            System.out.println("They are not friends, so nothing to remove.");
        }
    }

}
