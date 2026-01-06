<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
session_start();

// Database configuration
$host = 'localhost';
$dbname = 'db';
$username = 'root';
$password = '';

// Create a PDO instance
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die('Error: ' . $e->getMessage());
}

// Retrieve data from the form
$firstname = $_POST['firstname'];
$lastname = $_POST['lastname'];
$email = $_POST['email'];
$password = $_POST['password'];

// Check if the email already exists
$emailCheckQuery = "SELECT COUNT(*) FROM users WHERE email = :email";
$emailCheckStmt = $pdo->prepare($emailCheckQuery);
$emailCheckStmt->bindParam(':email', $email);
$emailCheckStmt->execute();
$emailExists = $emailCheckStmt->fetchColumn();

if ($emailExists > 0) {
    // Email already exists, show error alert
    echo '<script type="text/javascript">
            alert("The email is already registered. Please use a different email.");
            window.history.back(); // Redirects user back to the previous page
          </script>';
} else {
    // Hash the password for security
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);

    // SQL query for insertion
    $sql = "INSERT INTO users (firstname, lastname, email, password) VALUES (:firstname, :lastname, :email, :password)";

    // Prepare and execute the statement
    $stmt = $pdo->prepare($sql);
    $stmt->bindParam(':firstname', $firstname);
    $stmt->bindParam(':lastname', $lastname);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':password', $hashed_password);

    if ($stmt->execute()) {
        // Show success alert and redirect
        echo '<script type="text/javascript">
                alert("Sign up successful!");
                window.location.href = "login.html";
              </script>';
    } else {
        // Show error alert
        echo '<script type="text/javascript">
                alert("Error occurred while signing up. Please try again.");
              </script>';
    }
}
?>
