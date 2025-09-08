// Import Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAI5N_bUPKGwOK8PCXFXIegNcNmmI4iqDA",
  authDomain: "ezpaypro.firebaseapp.com",
  projectId: "ezpaypro",
  storageBucket: "ezpaypro.firebasestorage.app",
  messagingSenderId: "727564043033",
  appId: "1:727564043033:web:a72398a52c847717b1bb88",
  measurementId: "G-LG4DBRD85Z"
};

// Init Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Captcha Generator
let captchaCode = "";
function generateCaptcha() {
  captchaCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  document.getElementById("captchaDisplay").innerText = captchaCode;
}

// Initial captcha load
generateCaptcha();

// Refresh captcha on button click
document.getElementById("refreshCaptcha").addEventListener("click", generateCaptcha);

// Login Handler
document.getElementById("loginBtn").addEventListener("click", async () => {
  const loginId = document.getElementById("loginId").value.trim();
  const password = document.getElementById("password").value.trim();
  const captchaInput = document.getElementById("captchaInput").value.trim().toUpperCase();

  // Captcha validation
  if (captchaInput !== captchaCode) {
    document.getElementById("errorMessage").innerText = "Invalid Captcha";
    generateCaptcha(); // regenerate captcha after invalid attempt
    return;
  }

  try {
    const adminsRef = collection(db, "admins");
    const snapshot = await getDocs(adminsRef);
    let isValid = false;

    snapshot.forEach(doc => {
      const data = doc.data();
      if (data.username === loginId && data.password === password) {
        isValid = true;
      }
    });

    if (isValid) {
      window.location.href = "dashboard.html"; // Redirect to dashboard
    } else {
      document.getElementById("errorMessage").innerText = "Invalid credentials";
      generateCaptcha(); // regenerate captcha if credentials fail
    }
  } catch (err) {
    console.error(err);
    document.getElementById("errorMessage").innerText = "Error logging in";
  }
});
