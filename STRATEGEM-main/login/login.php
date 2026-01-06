<?php
session_start();

// Database configuration
$dsn = 'mysql:host=localhost;dbname=db';
$username = 'root';
$password = '';

try {
    $pdo = new PDO($dsn, $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $email = $_POST["email"];
    $password = $_POST["password"];

    // Check if email exists
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        // Check password
        if (password_verify($password, $user['password'])) {
            // Successful login
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_email'] = $user['email'];
            header('Location: ../PAGES/home.html'); // Redirect to landing page
            exit;
        } else {
            // Incorrect password
            echo '<script>alert("Invalid password. Please try again.");
            window.history.back();
            </script>';
            
        }
    } else {
        // Email not registered
        echo '<script>alert("The email is not registered. Please sign up first.");
        window.history.back();
        </script>';
    }
}
?>
