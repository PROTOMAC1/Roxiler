import React from "react";
import styles from "../css/Home.module.css";
import profile from "../assets/Saidas_official.png"; // Ensure the path is correct

const Home = () => {
  return (
    <div className={styles.home}>
      <div className={styles.card}>
        <img
          src={profile} // Replace with your profile image
          alt="Profile"
          className={styles.profileImage}
        />
        <h2 className={styles.name}>Saidas Morvekar</h2>
        <p className={styles.email}>saidasmorvekar01@gmail.com</p>
        <p className={styles.phone}>+91 9373421250</p>
        <a
          href="https://github.com/your-github"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.github}
        >
          🔗 GitHub Profile
        </a>
      </div>
    </div>
  );
};

export default Home;
