# Overview
The goal of this project was to make a simple website with basic functionality that would store data in a cloud database, then edit or remove that data. The website I created can create basic to-do lists, and you can edit or remove old items on the list. This website also makes use of Firestore to store the lists, as well as implement basic security for the website. Firestore stores new user emails and passwords in a separate database from the lists, and the lists corresponding to the users are retrieved when a user logs in to their account.

The hope for making this project is that I'll better understand in the future how I can use cloud databases, both for security and for storage of data. It's generally unwise to have all the necessary information for a website stored inside the program itself or on a single device, so knowing how to use cloud databases will be very useful for pretty much any website-based project.

[Software Demo Video](https://youtu.be/bNhRIoRxpzM)

# Cloud Database
The cloud database I'm using is Cloud Firestore. It allows for real-time synchronization, which is important when the user is making frequent changes to the stored data. It also allows for a basic security system tied to the website.

The user stores data in the form of to-do items directly in a dedicated list in the database. The items can be altered and removed at any time by the user that created them, and only the user that created them has any kind of viewing or editing access to the items.

# Development Environment
I used Firestore and VS Code to create the website, and GitHub to host it. I used ChatGPT for certain syntax errors and understanding how to implement my website using Firestore.

The languages I used for this project are HTML, CSS, and JavaScript. I used the firebase-app, firebase-auth, and firebase-firestore libraries.

# Useful Websites
- [Firestore docs](https://firebase.google.com/docs/firestore)
- [MongoDB](https://www.mongodb.com/resources/basics/databases/cloud-databases)

# Future Work
- First, I'd like to add authentication when creating an account so the user can only create accounts for emails that they actually own. I'd do this by adding a verification email feature.
- I'd like to add more features to the to-do list, such as different types of to-do lists for short-term vs. long-term tasks or tasks that can be partially completed.
- I'd like to make different options for different types of lists, such as lists for shopping or chores.
