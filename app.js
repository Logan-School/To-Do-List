// Firebase's modular browser SDK is loaded directly from Google's CDN.
// This keeps the project simple: no npm install or build step is required.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Replace these placeholder values with the config object from:
// Firebase Console > Project settings > Your apps > SDK setup and configuration.
const firebaseConfig = {
  apiKey: "AIzaSyBz-J-1WP4boPrNNRmSVbQ6T6a8QTOVIEY",
  authDomain: "todo-list-84796.firebaseapp.com",
  projectId: "todo-list-84796",
  appId: "1:317909360606:web:c39578377511a66491c74f"
};

// Connect this website to your Firebase project and its services.
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// Get the elements used by the page.
const authSection = document.getElementById("auth-section");
const todoSection = document.getElementById("todo-section");
const authForm = document.getElementById("auth-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const createAccountButton = document.getElementById("create-account-button");
const signOutButton = document.getElementById("sign-out-button");
const userEmail = document.getElementById("user-email");
const addTaskForm = document.getElementById("add-task-form");
const newTaskInput = document.getElementById("new-task");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const statusMessage = document.getElementById("status-message");

// Firestore listeners return a function that stops the live updates.
let stopListeningToTasks = null;

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

// Convert common Firebase errors into messages that are easier to understand.
function getFriendlyError(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "That email already has an account. Try signing in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Please choose a stronger password (at least 6 characters).";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "The email or password is incorrect.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a little and try again.";
    case "permission-denied":
      return "Firestore blocked that action. Check that the security rules were published.";
    default:
      return error.message || "Something went wrong. Please try again.";
  }
}

// Sign in when the main form is submitted.
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await signIn();
});

async function signIn() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    showStatus("Signing in...");
    await signInWithEmailAndPassword(auth, email, password);
    // onAuthStateChanged will show the to-do list after sign-in succeeds.
    showStatus("");
  } catch (error) {
    showStatus(getFriendlyError(error), true);
  }
}

// Create a new account with the same email and password fields.
createAccountButton.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!authForm.reportValidity()) {
    return;
  }

  try {
    showStatus("Creating account...");
    await createUserWithEmailAndPassword(auth, email, password);
    // Firebase automatically signs in a user after account creation.
    showStatus("");
  } catch (error) {
    showStatus(getFriendlyError(error), true);
  }
});

// Sign out. The auth-state listener below will return the page to the sign-in view.
signOutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);
    showStatus("You have signed out.");
  } catch (error) {
    showStatus(getFriendlyError(error), true);
  }
});

// Firebase calls this whenever the user's sign-in state changes, including on page load.
onAuthStateChanged(auth, (user) => {
  if (user) {
    authSection.hidden = true;
    todoSection.hidden = false;
    userEmail.textContent = user.email || "Signed-in user";
    listenForTasks(user);
  } else {
    authSection.hidden = false;
    todoSection.hidden = true;
    userEmail.textContent = "";
    taskList.replaceChildren();
    emptyMessage.hidden = false;

    // Stop listening to the previous account's list after sign-out.
    if (stopListeningToTasks) {
      stopListeningToTasks();
      stopListeningToTasks = null;
    }
  }
});

// Each user's tasks live under users/{their UID}/tasks.
// The Firestore rules also check the UID, so changing this path in the browser
// cannot give one user access to another user's list.
function listenForTasks(user) {
  if (stopListeningToTasks) {
    stopListeningToTasks();
  }

  const tasksCollection = collection(db, "users", user.uid, "tasks");
  const tasksQuery = query(tasksCollection, orderBy("createdAt", "asc"));

  stopListeningToTasks = onSnapshot(
    tasksQuery,
    (snapshot) => {
      taskList.replaceChildren();
      emptyMessage.hidden = !snapshot.empty;

      snapshot.forEach((taskDocument) => {
        renderTask(user, taskDocument.id, taskDocument.data());
      });
    },
    (error) => {
      showStatus(getFriendlyError(error), true);
    }
  );
}

// Add a task to the currently signed-in user's private collection.
addTaskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const user = auth.currentUser;
  const text = newTaskInput.value.trim();

  if (!user || !text) {
    return;
  }

  try {
    await addDoc(collection(db, "users", user.uid, "tasks"), {
      text,
      completed: false,
      createdAt: serverTimestamp()
    });
    newTaskInput.value = "";
    newTaskInput.focus();
    showStatus("Task added.");
  } catch (error) {
    showStatus(getFriendlyError(error), true);
  }
});

function renderTask(user, taskId, task) {
  const listItem = document.createElement("li");
  listItem.className = "task-item";

  // A checkbox lets the user mark a task as complete without deleting it.
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed === true;
  checkbox.setAttribute("aria-label", `Mark ${task.text} as complete`);
  checkbox.addEventListener("change", async () => {
    await updateTask(user.uid, taskId, { completed: checkbox.checked });
  });

  const taskText = document.createElement("span");
  taskText.className = "task-text";
  taskText.textContent = task.text;
  if (task.completed) {
    taskText.classList.add("completed");
  }

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "small-button";
  editButton.textContent = "Edit";
  editButton.addEventListener("click", async () => {
    // A prompt keeps editing simple without adding another form to every row.
    const revisedText = window.prompt("Edit this task:", task.text);
    if (revisedText === null) {
      return; // The user pressed Cancel.
    }

    const cleanText = revisedText.trim();
    if (!cleanText) {
      showStatus("A task cannot be empty.", true);
      return;
    }
    if (cleanText.length > 250) {
      showStatus("Tasks must be 250 characters or fewer.", true);
      return;
    }

    await updateTask(user.uid, taskId, { text: cleanText });
  });

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "small-button delete-button";
  deleteButton.textContent = "Remove";
  deleteButton.addEventListener("click", async () => {
    if (!window.confirm("Remove this task?")) {
      return;
    }

    try {
      await deleteDoc(doc(db, "users", user.uid, "tasks", taskId));
      showStatus("Task removed.");
    } catch (error) {
      showStatus(getFriendlyError(error), true);
    }
  });

  listItem.append(checkbox, taskText, editButton, deleteButton);
  taskList.append(listItem);
}

// Update one task. Only the task's owner can complete this operation under the rules.
async function updateTask(userId, taskId, changes) {
  try {
    await updateDoc(doc(db, "users", userId, "tasks", taskId), changes);
    showStatus("Task updated.");
  } catch (error) {
    showStatus(getFriendlyError(error), true);
  }
}
