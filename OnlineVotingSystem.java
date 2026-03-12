import java.util.ArrayList;
import java.util.HashMap;
import java.util.Scanner;

class Candidate {
    String name;
    int votes;

    Candidate(String name) {
        this.name = name;
        this.votes = 0;
    }
}

public class OnlineVotingSystem {
    static ArrayList<Candidate> candidates = new ArrayList<>();
    static HashMap<String, Boolean> votedUsers = new HashMap<>();
    static String currentUserName = "";
    static String currentUserEmail = "";

    public static void initializeCandidates() {
        candidates.add(new Candidate("Candidate 1"));
        candidates.add(new Candidate("Candidate 2"));
        candidates.add(new Candidate("Candidate 3"));
    }

    public static void showHome() {
        System.out.println("\n===== ONLINE VOTING SYSTEM =====");
        System.out.println("1. Login");
        System.out.println("2. Vote");
        System.out.println("3. View Results");
        System.out.println("4. Exit");
    }

    public static void loginUser(Scanner sc) {
        System.out.print("Enter Name: ");
        currentUserName = sc.nextLine();

        System.out.print("Enter Email: ");
        currentUserEmail = sc.nextLine().toLowerCase();

        if (currentUserName.length() < 2 || !currentUserEmail.contains("@")) {
            System.out.println("Invalid name or email.");
            currentUserName = "";
            currentUserEmail = "";
            return;
        }

        System.out.println("Login successful. Welcome " + currentUserName + "!");
    }

    public static void voteCandidate(Scanner sc) {
        if (currentUserEmail.equals("")) {
            System.out.println("Please login first.");
            return;
        }

        if (votedUsers.containsKey(currentUserEmail)) {
            System.out.println("You already voted.");
            return;
        }

        System.out.println("\n===== CANDIDATES =====");
        for (int i = 0; i < candidates.size(); i++) {
            System.out.println((i + 1) + ". " + candidates.get(i).name);
        }

        System.out.print("Choose candidate number: ");
        int choice = sc.nextInt();
        sc.nextLine();

        if (choice < 1 || choice > candidates.size()) {
            System.out.println("Invalid candidate choice.");
            return;
        }

        candidates.get(choice - 1).votes++;
        votedUsers.put(currentUserEmail, true);

        System.out.println("Vote cast successfully for " + candidates.get(choice - 1).name);
    }

    public static void showResults() {
        System.out.println("\n===== VOTING RESULTS =====");
        int totalVotes = 0;

        for (Candidate c : candidates) {
            totalVotes += c.votes;
        }

        for (Candidate c : candidates) {
            double percentage = 0.0;
            if (totalVotes > 0) {
                percentage = (c.votes * 100.0) / totalVotes;
            }

            System.out.printf("%s : %d vote(s) - %.2f%%\n", c.name, c.votes, percentage);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        initializeCandidates();

        while (true) {
            showHome();
            System.out.print("Enter your choice: ");
            int choice = sc.nextInt();
            sc.nextLine();

            switch (choice) {
                case 1:
                    loginUser(sc);
                    break;
                case 2:
                    voteCandidate(sc);
                    break;
                case 3:
                    showResults();
                    break;
                case 4:
                    System.out.println("Exiting Online Voting System...");
                    sc.close();
                    return;
                default:
                    System.out.println("Invalid choice.");
            }
        }
    }
}