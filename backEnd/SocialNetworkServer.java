import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
// --- AI IMPORTS REMOVED ---

public class SocialNetworkServer {

    // --- API_KEY REMOVED ---

    // --- PersonData class IS REVERTED (bio removed) ---
    private class PersonData {
        List<String> friends;
        long joinedAt; // Store the timestamp

        // Constructor for new people
        PersonData() {
            this.friends = new ArrayList<>();
            this.joinedAt = System.currentTimeMillis(); // Set the date on creation
        }

        // Constructor for copying (to keep our server thread-safe)
        PersonData(List<String> friends, long joinedAt) {
            this.friends = new ArrayList<>(friends); // Copy the list
            this.joinedAt = joinedAt;
        }
    }
    // --- END UPDATED CLASS ---


    // --- HASHMAP IS UPGRADED ---
    private final HashMap<String, PersonData> adjacencyMap = new HashMap<>();

    public static void main(String[] args) throws Exception {
        SocialNetworkServer server = new SocialNetworkServer();
        server.seedExampleData();
        server.startServer(8000);
    }

    private void seedExampleData() {
        // --- Reverted to simple addPerson ---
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

    private void startServer(int port) throws IOException {
        HttpServer httpServer = HttpServer.create(new InetSocketAddress(port), 0);

        httpServer.createContext("/health", new HealthCheckHandler());
        httpServer.createContext("/addPerson", new AddPersonHandler());
        httpServer.createContext("/addFriendship", new AddFriendshipHandler());
        httpServer.createContext("/getNetwork", new GetNetworkHandler());
        httpServer.createContext("/shortestPath", new ShortestPathHandler());
        httpServer.createContext("/mutualFriends", new MutualFriendsHandler());
        httpServer.createContext("/removePerson", new RemovePersonHandler());
        httpServer.createContext("/removeFriendship", new RemoveFriendshipHandler());
        
        // --- AI HANDLER REMOVED ---

        httpServer.setExecutor(null);
        System.out.println("Server started at http://localhost:" + port);
        httpServer.start();
    }

    // --- LOGIC METHODS ---

    private synchronized void addPerson(String personName) {
        if (personName == null || personName.trim().isEmpty()) return;
        // Now we add a new PersonData object instead of just a List
        adjacencyMap.putIfAbsent(personName, new PersonData());
    }

    private synchronized void addFriendship(String a, String b) {
        if (a == null || b == null || a.equals(b)) return;
        // Make sure both people exist, creating them if they don't
        addPerson(a); 
        addPerson(b); 
        
        // Get the friends list from inside the PersonData object
        List<String> la = adjacencyMap.get(a).friends;
        List<String> lb = adjacencyMap.get(b).friends;
        
        if (!la.contains(b)) la.add(b);
        if (!lb.contains(a)) lb.add(a);
    }

    private synchronized void removePerson(String personName) {
        if (personName == null || !adjacencyMap.containsKey(personName)) return;

        // Iterate over the PersonData objects
        for (PersonData data : adjacencyMap.values()) {
            // Remove the person from each friends list
            data.friends.remove(personName);
        }
        adjacencyMap.remove(personName);
    }

    private synchronized void removeFriendship(String personA, String personB) {
        PersonData dataA = adjacencyMap.get(personA);
        PersonData dataB = adjacencyMap.get(personB);
        if (dataA != null) dataA.friends.remove(personB);
        if (dataB != null) dataB.friends.remove(personA);
    }

    // This method creates a deep copy of our map to send safely
    private synchronized Map<String, PersonData> snapshotNetwork() {
        HashMap<String, PersonData> copy = new HashMap<>();
        for (Map.Entry<String, PersonData> e : adjacencyMap.entrySet()) {
            PersonData original = e.getValue();
            // Use the copy-constructor (bio removed)
            copy.put(e.getKey(), new PersonData(original.friends, original.joinedAt));
        }
        return copy;
    }

    private List<String> findMutual(String first, String second) {
        if (!adjacencyMap.containsKey(first) || !adjacencyMap.containsKey(second)) return new ArrayList<>();
        
        // Get friends list from PersonData
        Set<String> setA = new HashSet<>(adjacencyMap.get(first).friends);
        List<String> result = new ArrayList<>();
        
        // Get friends list from PersonData
        for (String f : adjacencyMap.get(second).friends) {
            if (setA.contains(f)) result.add(f);
        }
        return result;
    }

    private List<String> shortestPath(String sourceUser, String targetUser) {
        if (!adjacencyMap.containsKey(sourceUser) || !adjacencyMap.containsKey(targetUser)) {
            return new ArrayList<>();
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
            
            // Get the PersonData to access the friends list
            PersonData currentData = adjacencyMap.get(current);
            if (currentData == null) continue; // Should not happen, but safe to check

            for (String neighbor : currentData.friends) {
                if (!visitedSet.contains(neighbor)) {
                    visitedSet.add(neighbor);
                    predecessorMap.put(neighbor, current);
                    queue.add(neighbor);
                }
            }
        }
        if (!found) return new ArrayList<>();
        
        LinkedList<String> path = new LinkedList<>();
        String step = targetUser;
        while (step != null) {
            path.addFirst(step);
            step = predecessorMap.get(step);
        }
        if (!path.isEmpty() && !path.getFirst().equals(sourceUser)) {
            path.addFirst(sourceUser);
        }
        return path;
    }

    // ---------- HTTP Handlers (NOW WITH LOGGING) ----------

    private class HealthCheckHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
                sendResponse(exchange, 204, ""); return;
            }
            
            // --- LOGGING ---
            System.out.println("---------------------------------------");
            System.out.println("[REQUEST]  /health (GET)");
            System.out.println("[RESPONSE] SUCCESS: Status ok");
            System.out.println("---------------------------------------\n");
            // --- END LOGGING ---
            
            sendResponse(exchange, 200, "{\"status\":\"ok\"}");
        }
    }

    // --- AddPersonHandler IS REVERTED ---
    private class AddPersonHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
                sendResponse(exchange, 204, ""); return;
            }

            // --- LOGGING ---
            System.out.println("---------------------------------------");
            System.out.println("[REQUEST]  /addPerson (POST)");
            // --- END LOGGING ---

            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, 405, "{\"error\":\"Use POST\"}"); return;
            }
            String body = readRequestBody(exchange);
            String name = parseJsonField(body, "name");
            // --- bio field REMOVED ---

            // --- LOGGING ---
            System.out.println("[PARAMS]   Name: " + name);
            // --- END LOGGING ---

            if (name == null || name.trim().isEmpty()) {
                // --- LOGGING ---
                System.out.println("[RESPONSE] FAILED: Name required.");
                System.out.println("---------------------------------------\n");
                // --- END LOGGING ---
                sendResponse(exchange, 400, "{\"error\":\"Name required\"}"); return;
            }
            
            // Use the simple addPerson method
            addPerson(name); 
            
            // --- LOGGING ---
            System.out.println("[RESPONSE] SUCCESS: " + name + " added.");
            System.out.println("---------------------------------------\n");
            // --- END LOGGING ---
            
            sendResponse(exchange, 200, "{\"status\":\"ok\",\"added\":\"" + escapeJson(name) + "\"}");
        }
    }

    private class AddFriendshipHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
                sendResponse(exchange, 204, ""); return;
            }

            // --- LOGGING ---
            System.out.println("---------------------------------------");
            System.out.println("[REQUEST]  /addFriendship (POST)");
            // --- END LOGGING ---

            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, 405, "{\"error\":\"Use POST\"}"); return;
            }
            String body = readRequestBody(exchange);
            String a = parseJsonField(body, "a");
            String b = parseJsonField(body, "b");

            // --- LOGGING ---
            System.out.println("[PARAMS]   Person A: " + a + ", Person B: " + b);
            // --- END LOGGING ---

            if (a == null || b == null || a.trim().isEmpty() || b.trim().isEmpty()) {
                // --- LOGGING ---
                System.out.println("[RESPONSE] FAILED: Fields a and b required.");
                System.out.println("---------------------------------------\n");
                // --- END LOGGING ---
                sendResponse(exchange, 400, "{\"error\":\"Fields a and b required\"}"); return;
            }
            addFriendship(a, b);
            
            // --- LOGGING ---
            System.out.println("[RESPONSE] SUCCESS: Friendship " + a + "<->" + b + " added.");
            System.out.println("---------------------------------------\n");
            // --- END LOGGING ---
            
            sendResponse(exchange, 200, "{\"status\":\"ok\",\"friendship\":\"" + escapeJson(a) + "<->" + escapeJson(b) + "\"}");
        }
    }

    private class RemovePersonHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
                sendResponse(exchange, 204, ""); return;
            }

            // --- LOGGING ---
            System.out.println("---------------------------------------");
            System.out.println("[REQUEST]  /removePerson (POST)");
            // --- END LOGGING ---

            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, 405, "{\"error\":\"Use POST\"}"); return;
            }
            String body = readRequestBody(exchange);
            String name = parseJsonField(body, "name");
            
            // --- LOGGING ---
            System.out.println("[PARAMS]   Name: " + name);
            // --- END LOGGING ---

            if (name == null || name.trim().isEmpty()) {
                // --- LOGGING ---
                System.out.println("[RESPONSE] FAILED: Name required.");
                System.out.println("---------------------------------------\n");
                // --- END LOGGING ---
                sendResponse(exchange, 400, "{\"error\":\"Name required\"}"); return;
            }
            removePerson(name);
            
            // --- LOGGING ---
            System.out.println("[RESPONSE] SUCCESS: " + name + " removed.");
            System.out.println("---------------------------------------\n");
            // --- END LOGGING ---
            
            sendResponse(exchange, 200, "{\"status\":\"ok\",\"removed\":\"" + escapeJson(name) + "\"}");
        }
    }

    private class RemoveFriendshipHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
                sendResponse(exchange, 204, ""); return;
            }

            // --- LOGGING ---
            System.out.println("---------------------------------------");
            System.out.println("[REQUEST]  /removeFriendship (POST)");
            // --- END LOGGING ---

            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, 405, "{\"error\":\"Use POST\"}"); return;
            }
            String body = readRequestBody(exchange);
            String a = parseJsonField(body, "a");
            String b = parseJsonField(body, "b");
            
            // --- LOGGING ---
            System.out.println("[PARAMS]   Person A: " + a + ", Person B: " + b);
            // --- END LOGGING ---

            if (a == null || b == null || a.trim().isEmpty() || b.trim().isEmpty()) {
                // --- LOGGING ---
                System.out.println("[RESPONSE] FAILED: Fields a and b required.");
                System.out.println("---------------------------------------\n");
                // --- END LOGGING ---
                sendResponse(exchange, 400, "{\"error\":\"Fields a and b required\"}"); return;
            }
            removeFriendship(a, b);
            
            // --- LOGGING ---
            System.out.println("[RESPONSE] SUCCESS: Friendship " + a + "<->" + b + " removed.");
            System.out.println("---------------------------------------\n");
            // --- END LOGGING ---

            sendResponse(exchange, 200, "{\"status\":\"ok\",\"removed\":\"" + escapeJson(a) + "<->" + escapeJson(b) + "\"}");
        }
    }

    private class GetNetworkHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                sendResponse(exchange, 405, "{\"error\":\"Use GET\"}");
                return;
            }
            
            // --- LOGGING ---
            System.out.println("---------------------------------------");
            System.out.println("[REQUEST]  /getNetwork (GET)");
            // --- END LOGGING ---

            Map<String, PersonData> snap = snapshotNetwork();
            String json = mapToJson(snap); 
            
            // --- LOGGING ---
            System.out.println("[RESPONSE] SUCCESS: Sent network snapshot (" + snap.size() + " people).");
            System.out.println("---------------------------------------\n");
            // --- END LOGGING ---
            
            sendResponse(exchange, 200, json);
        }
    }

    private class ShortestPathHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                sendResponse(exchange, 405, "{\"error\":\"Use GET\"}");
                return;
            }

            // --- LOGGING ---
            System.out.println("---------------------------------------");
            System.out.println("[REQUEST]  /shortestPath (GET)");
            // --- END LOGGING ---

            Map<String, String> q = queryToMap(exchange.getRequestURI());
            String from = q.get("from");
            String to = q.get("to");
            
            // --- LOGGING ---
            System.out.println("[PARAMS]   From: " + from + ", To: " + to);
            // --- END LOGGING ---
            
            if (from == null || to == null) {
                // --- LOGGING ---
                System.out.println("[RESPONSE] FAILED: Query params from and to required.");
                System.out.println("---------------------------------------\n");
                // --- END LOGGING ---
                sendResponse(exchange, 400, "{\"error\":\"Query params from and to required\"}");
                return;
            }
            List<String> path = shortestPath(from, to);
            String json = listToJson(path);
            
            // --- LOGGING ---
            System.out.println("[RESPONSE] SUCCESS: Path found. " + path);
            System.out.println("---------------------------------------\n");
            // --- END LOGGING ---
            
            sendResponse(exchange, 200, json);
        }
    }

    private class MutualFriendsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!exchange.getRequestMethod().equalsIgnoreCase("GET")) {
                sendResponse(exchange, 405, "{\"error\":\"Use GET\"}");
                return;
            }
            
            // --- LOGGING ---
            System.out.println("---------------------------------------");
            System.out.println("[REQUEST]  /mutualFriends (GET)");
            // --- END LOGGING ---

            Map<String, String> q = queryToMap(exchange.getRequestURI());
            String u1 = q.get("u1");
            String u2 = q.get("u2");
            
            // --- LOGGING ---
            System.out.println("[PARAMS]   User 1: " + u1 + ", User 2: " + u2);
            // --- END LOGGING ---
            
            if (u1 == null || u2 == null) {
                // --- LOGGING ---
                System.out.println("[RESPONSE] FAILED: Query params u1 and u2 required.");
                System.out.println("---------------------------------------\n");
                // --- END LOGGING ---
                sendResponse(exchange, 400, "{\"error\":\"Query params u1 and u2 required\"}");
                return;
            }
            List<String> mutual = findMutual(u1, u2);
            String json = listToJson(mutual);
            
            // --- LOGGING ---
            System.out.println("[RESPONSE] SUCCESS: Mutual friends found. " + mutual);
            System.out.println("---------------------------------------\n");
            // --- END LOGGING ---

            sendResponse(exchange, 200, json);
        }
    }

    // --- AI HANDLER AND HELPER METHODS REMOVED ---


    // ---------- Utilities ----------

    private static void sendResponse(HttpExchange exchange, int statusCode, String body) throws IOException {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "http://localhost:3000");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
        
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().add("Content-Type", "application/json; charset=utf-8");
        
        if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
             exchange.sendResponseHeaders(statusCode, -1); 
             return;
        } else {
             exchange.sendResponseHeaders(statusCode, bytes.length);
        }

        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String readRequestBody(HttpExchange exchange) throws IOException {
        InputStream is = exchange.getRequestBody();
        StringBuilder sb = new StringBuilder();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
        }
        return sb.toString().trim();
    }

    private static String parseJsonField(String json, String field) {
        if (json == null) return null;
        String key = "\"" + field + "\"";
        int idx = json.indexOf(key);
        if (idx == -1) return null;
        int colon = json.indexOf(":", idx + key.length());
        if (colon == -1) return null;
        int start = json.indexOf("\"", colon);
        if (start == -1) return null;
        int end = json.indexOf("\"", start + 1);
        if (end == -1) return null;
        return json.substring(start + 1, end);
    }

    private static String escapeJson(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    private static Map<String, String> queryToMap(URI uri) throws UnsupportedEncodingException {
        Map<String, String> result = new HashMap<>();
        String query = uri.getRawQuery();
        if (query == null) return result;
        String[] pairs = query.split("&");
        for (String pair : pairs) {
            int idx = pair.indexOf("=");
            if (idx == -1) continue;
            String key = URLDecoder.decode(pair.substring(0, idx), "UTF-8");
            String value = URLDecoder.decode(pair.substring(idx + 1), "UTF-8");
            result.put(key, value);
        }
        return result;
    }

    private static String listToJson(List<String> list) {
        StringBuilder sb = new StringBuilder();
        sb.append("[");
        boolean first = true;
        for (String s : list) {
            if (!first) sb.append(",");
            sb.append("\"").append(escapeJson(s)).append("\"");
            first = false;
        }
        sb.append("]");
        return sb.toString();
    }

    // --- mapToJson IS REVERTED (bio removed) ---
    private static String mapToJson(Map<String, PersonData> map) {
        StringBuilder sb = new StringBuilder();
        sb.append("{");
        boolean firstPerson = true;
        for (Map.Entry<String, PersonData> entry : map.entrySet()) {
            if (!firstPerson) sb.append(",");
            
            String personName = entry.getKey();
            PersonData data = entry.getValue();
            
            sb.append("\"").append(escapeJson(personName)).append("\": {");
            
            // "joinedAt": 123456789,
            sb.append("\"joinedAt\": ").append(data.joinedAt).append(","); // <-- Note the comma
            
            // "friends": [ ... ] (This is the last item, no comma)
            sb.append("\"friends\": ");
            sb.append(listToJson(data.friends)); 
            
            sb.append("}"); // Close person object
            firstPerson = false;
        }
        sb.append("}");
        return sb.toString();
    }
}