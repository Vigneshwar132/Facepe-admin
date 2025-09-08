import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAI5N_bUPKGwOK8PCXFXIegNcNmmI4iqDA",
  authDomain: "ezpaypro.firebaseapp.com",
  projectId: "ezpaypro",
  storageBucket: "ezpaypro.firebasestorage.app",
  messagingSenderId: "727564043033",
  appId: "1:727564043033:web:a72398a52c847717b1bb88",
  measurementId: "G-LG4DBRD85Z"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function hashFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      crypto.subtle.digest("SHA-256", reader.result)
        .then(hashBuffer => {
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
          resolve(hashHex);
        })
        .catch(reject);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

function generateAccountNumber() {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const quarter = Math.floor((now.getMonth() / 3)) + 1;
  const monthInQuarter = (now.getMonth() % 3) + 1;
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `${year}${quarter.toString().padStart(2, '0')}${monthInQuarter.toString().padStart(2, '0')}${randomDigits}`;
}

window.showAddMerchantForm = function () {
  document.getElementById("add-merchant-form").style.display = "block";
}
document.getElementById("submit-merchant").addEventListener("click", async () => {
  const name = document.getElementById("merchant-name").value;
  const email = document.getElementById("merchant-email").value;
  const countryCode = document.getElementById("country-code").value;
  const phone = document.getElementById("merchant-phone").value;
  const panFile = document.getElementById("pancard").files[0];
  const aadhaarFile = document.getElementById("aadhaar").files[0];
  const country = document.getElementById("country").value;
  const state = document.getElementById("state").value;
  const district = document.getElementById("district").value;
  const area = document.getElementById("area").value;
  const pincode = document.getElementById("pincode").value;
  const terminals = document.getElementById("terminals").value;

  if (!name || !phone ||!email || !panFile || !aadhaarFile) {
    document.getElementById("status").textContent = "Please fill all required fields";
    return;
  }

  const panHash = await hashFile(panFile);
  const aadhaarHash = await hashFile(aadhaarFile);
  const accountNumber = generateAccountNumber();

  await addDoc(collection(db, "merchants"), {
    merchantName: name,
    email,
    phoneNumber: `${countryCode}${phone}`,
    panHash,
    aadhaarHash,
    location: { country, state, district, area, pincode },
    terminals: parseInt(terminals),
    accountNumber
  });

  document.getElementById("status").textContent = `Merchant added! Account Number: ${accountNumber}`;
});

