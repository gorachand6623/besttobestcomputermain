import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, collection, onSnapshot, addDoc, serverTimestamp, getDocs, query, where, orderBy } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAtAB_KpX2nP5YNX6-T9z02XO52Z76krNU",
    authDomain: "csc-shop.firebaseapp.com",
    projectId: "csc-shop",
    storageBucket: "csc-shop.firebasestorage.app",
    messagingSenderId: "1016796547445",
    appId: "1:1016796547445:web:6861de817de8d6c2dfab3c",
    measurementId: "G-S59FZCHQK2"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const shopWhatsApp = "916204339748";

let currentUser = null;

// Mobile Menu Toggle
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const barIcon = document.getElementById("bar");

if (menuBtn) {
    menuBtn.addEventListener("click", () => {
        navLinks.classList.toggle("showData");
        barIcon.className = navLinks.classList.contains("showData") ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("showData");
            barIcon.className = "fa-solid fa-bars";
        });
    });
}

// Customer Auth & Account UI
const loginOpenBtn = document.getElementById("loginOpenBtn");
const userLoggedInProfile = document.getElementById("userLoggedInProfile");
const userEmailDisplay = document.getElementById("userEmailDisplay");
const logoutUserBtn = document.getElementById("logoutUserBtn");
const authModal = document.getElementById("authModal");
const closeAuthModal = document.getElementById("closeAuthModal");

const loginFormContainer = document.getElementById("loginFormContainer");
const registerFormContainer = document.getElementById("registerFormContainer");
const forgotFormContainer = document.getElementById("forgotFormContainer");

onAuthStateChanged(auth, (user) => {
    currentUser = user;
    if (user) {
        loginOpenBtn.style.display = "none";
        userLoggedInProfile.style.display = "inline-flex";
        userEmailDisplay.innerText = user.email.split("@")[0];
    } else {
        loginOpenBtn.style.display = "inline-block";
        userLoggedInProfile.style.display = "none";
    }
});

loginOpenBtn.addEventListener("click", () => {
    loginFormContainer.style.display = "block";
    registerFormContainer.style.display = "none";
    forgotFormContainer.style.display = "none";
    authModal.style.display = "flex";
});

closeAuthModal.addEventListener("click", () => authModal.style.display = "none");

document.getElementById("registerSwitch").addEventListener("click", (e) => {
    e.preventDefault();
    loginFormContainer.style.display = "none";
    registerFormContainer.style.display = "block";
});

document.getElementById("loginSwitch").addEventListener("click", (e) => {
    e.preventDefault();
    registerFormContainer.style.display = "none";
    loginFormContainer.style.display = "block";
});

document.getElementById("forgotPassSwitch").addEventListener("click", (e) => {
    e.preventDefault();
    loginFormContainer.style.display = "none";
    forgotFormContainer.style.display = "block";
});

document.getElementById("backToLoginSwitch").addEventListener("click", (e) => {
    e.preventDefault();
    forgotFormContainer.style.display = "none";
    loginFormContainer.style.display = "block";
});

// Login Submit
document.getElementById("loginSubmitBtn").addEventListener("click", async () => {
    const email = document.getElementById("loginEmail").value.trim();
    const pass = document.getElementById("loginPassword").value;
    if (!email || !pass) return alert("Please enter email and password.");
    try {
        await signInWithEmailAndPassword(auth, email, pass);
        authModal.style.display = "none";
    } catch (err) {
        alert("Login Failed: " + err.message);
    }
});

// Register Submit
document.getElementById("registerSubmitBtn").addEventListener("click", async () => {
    const email = document.getElementById("regEmail").value.trim();
    const pass = document.getElementById("regPassword").value;
    if (!email || pass.length < 6) return alert("Enter valid email and password (min 6 chars).");
    try {
        await createUserWithEmailAndPassword(auth, email, pass);
        alert("Account created successfully!");
        authModal.style.display = "none";
    } catch (err) {
        alert("Registration Failed: " + err.message);
    }
});

// Forgot Password Submit
document.getElementById("forgotSubmitBtn").addEventListener("click", async () => {
    const email = document.getElementById("forgotEmail").value.trim();
    if (!email) return alert("Please enter your registered email.");
    try {
        await sendPasswordResetEmail(auth, email);
        alert("Password reset link sent to your email!");
        forgotFormContainer.style.display = "none";
        loginFormContainer.style.display = "block";
    } catch (err) {
        alert("Error: " + err.message);
    }
});

logoutUserBtn.addEventListener("click", async () => {
    await signOut(auth);
});

// My Orders Modal
const myOrdersShowBtn = document.getElementById("myOrdersShowBtn");
const myOrdersModal = document.getElementById("myOrdersModal");
const closeMyOrdersModal = document.getElementById("closeMyOrdersModal");
const myOrdersList = document.getElementById("myOrdersList");

myOrdersShowBtn.addEventListener("click", async () => {
    if (!currentUser) return;
    myOrdersModal.style.display = "flex";
    myOrdersList.innerHTML = "<p style='text-align:center;'>Loading your orders...</p>";

    try {
        const q = query(collection(db, "orders"), where("userId", "==", currentUser.uid));
        const snap = await getDocs(q);
        if (snap.empty) {
            myOrdersList.innerHTML = "<p style='text-align:center; color:#64748b;'>You haven't placed any orders while logged in yet.</p>";
            return;
        }
        let html = "";
        snap.forEach(doc => {
            const o = doc.data();
            html += `
                <div style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 12px; background: #f8fafc;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <strong style="color:#0284c7;">ID: ${o.trackingId}</strong>
                        <span style="background:#dbeafe; color:#1d4ed8; padding:3px 10px; border-radius:20px; font-size:12px; font-weight:600;">${o.status}</span>
                    </div>
                    <p style="font-size:14px;"><strong>${o.serviceName}</strong> (Qty: ${o.quantity}) — <strong>₹${o.totalPrice}</strong></p>
                    <small style="color:#64748b;">Payment: ${o.paymentMethod}</small>
                </div>
            `;
        });
        myOrdersList.innerHTML = html;
    } catch (err) {
        myOrdersList.innerHTML = `<p style='color:red;'>Error: ${err.message}</p>`;
    }
});

closeMyOrdersModal.addEventListener("click", () => myOrdersModal.style.display = "none");

// Live Services
const servicesGrid = document.getElementById("servicesGrid");
const mainContainer = document.getElementById("mainContainer");
const itemPage = document.getElementById("itemPage");
const itemImg = document.getElementById("itemImg");
const itemTitle = document.getElementById("itemTitle");
const itemRate = document.getElementById("itemRate");
const itemQty = document.getElementById("itemQty");
const totalPrice = document.getElementById("totalPrice");
const backBtn = document.getElementById("backBtn");

let selectedService = "";
let unitPrice = 0;

function getTimestampMillis(ts) {
    if (!ts) return 0;
    if (typeof ts.toMillis === "function") return ts.toMillis();
    if (typeof ts === "number") return ts;
    return 0;
}

function listenLiveServices() {
    const colRef = collection(db, "csc_services");

    onSnapshot(colRef, (snapshot) => {
        servicesGrid.innerHTML = "";

        if (snapshot.empty) {
            servicesGrid.innerHTML = "<p class='loading-text'>Services updating soon. Contact: +91 6204339748</p>";
            return;
        }

        const items = [];
        snapshot.forEach((docSnap) => {
            items.push({ id: docSnap.id, ...docSnap.data() });
        });

        items.sort((a, b) => getTimestampMillis(a.createdAt) - getTimestampMillis(b.createdAt));

        items.forEach((item) => {
            const fallbackImg = `https://placehold.co/400x250/0284c7/ffffff?text=${encodeURIComponent(item.title || "Service")}`;
            const imgSrc = (item.img && item.img.trim() !== "") ? item.img.trim() : fallbackImg;

            const card = document.createElement("div");
            card.className = "crd";
            card.innerHTML = `
                <img src="${imgSrc}" alt="${item.title}" onerror="this.onerror=null; this.src='${fallbackImg}';">
                <div class="crd-body">
                    <h3>${item.title}</h3>
                    <div class="stars">
                        <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
                    </div>
                    <p class="price">&#8377;${item.price} <span>${item.unit || ""}</span></p>
                    <button class="order-tag">Book Now</button>
                </div>
            `;

            card.addEventListener("click", () => {
                selectedService = item.title;
                unitPrice = parseFloat(item.price) || 0;
                itemImg.src = imgSrc;
                itemImg.onerror = () => { itemImg.src = fallbackImg; };
                itemTitle.innerText = item.title;
                itemRate.innerHTML = `&#8377;${item.price} ${item.unit || ""}`;
                itemQty.value = 1;
                totalPrice.innerHTML = `&#8377;${unitPrice}`;

                mainContainer.style.display = "none";
                itemPage.style.display = "flex";
                window.scrollTo(0, 0);
            });

            servicesGrid.appendChild(card);
        });
    }, (error) => {
        console.error("Realtime sync error:", error);
        servicesGrid.innerHTML = `<p class='loading-text' style='color:#dc2626;'>Unable to load services right now. Please refresh.</p>`;
    });
}

listenLiveServices();

itemQty.addEventListener("input", () => {
    const qty = Math.max(1, parseInt(itemQty.value) || 1);
    totalPrice.innerHTML = `&#8377;${qty * unitPrice}`;
});

backBtn.addEventListener("click", () => {
    itemPage.style.display = "none";
    mainContainer.style.display = "block";
});

// Modal & Order Logic
const buyBtn = document.getElementById("buyBtn");
const modalOverlay = document.getElementById("modalOverlay");
const closeModal = document.getElementById("closeModal");
const modalSummary = document.getElementById("modalSummary");
const submitOrder = document.getElementById("submitOrder");
const successModal = document.getElementById("successModal");
const closeSuccessModal = document.getElementById("closeSuccessModal");

buyBtn.addEventListener("click", () => {
    const qty = Math.max(1, parseInt(itemQty.value) || 1);
    modalSummary.innerText = `Service: ${selectedService} | Qty: ${qty} | Est. Total: ₹${qty * unitPrice}`;
    modalOverlay.style.display = "flex";
});

closeModal.addEventListener("click", () => modalOverlay.style.display = "none");
closeSuccessModal.addEventListener("click", () => successModal.style.display = "none");

function generateTrackingId() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let id = "BTB-";
    for (let i = 0; i < 6; i++) {
        id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id;
}

submitOrder.addEventListener("click", async () => {
    const name = document.getElementById("custName").value.trim();
    const address = document.getElementById("custAddress").value.trim();
    const num = document.getElementById("custNum").value.trim();
    const payment = document.getElementById("payMethod").value;
    const qty = Math.max(1, parseInt(itemQty.value) || 1);

    if (!name || !address || !num) {
        alert("Please fill all your details first!");
        return;
    }

    submitOrder.disabled = true;
    submitOrder.innerText = "Placing Order...";

    const trackingId = generateTrackingId();

    try {
        await addDoc(collection(db, "orders"), {
            serviceName: selectedService,
            quantity: qty,
            totalPrice: qty * unitPrice,
            customerName: name,
            customerAddress: address,
            customerPhone: num,
            paymentMethod: payment,
            orderDate: serverTimestamp(),
            status: "Order Submitted",
            trackingId: trackingId,
            userId: currentUser ? currentUser.uid : null
        });

        modalOverlay.style.display = "none";
        document.getElementById("generatedTrackingId").innerText = trackingId;
        successModal.style.display = "flex";
        
        document.getElementById("custName").value = "";
        document.getElementById("custAddress").value = "";
        document.getElementById("custNum").value = "";
    } catch (err) {
        alert("Error placing order: " + err.message);
    } finally {
        submitOrder.disabled = false;
        submitOrder.innerText = "Confirm & Place Order";
    }
});

window.copyTrackingId = () => {
    const idText = document.getElementById("generatedTrackingId").innerText;
    navigator.clipboard.writeText(idText);
    alert("Tracking ID Copied: " + idText);
};

async function trackOrder() {
    const trackInput = document.getElementById("trackInput").value.trim().toUpperCase();
    const trackResult = document.getElementById("trackResult");
    
    if (!trackInput) {
        alert("Please enter a Tracking ID!");
        return;
    }
    
    trackResult.innerText = "Searching...";
    
    try {
        const q = query(collection(db, "orders"), where("trackingId", "==", trackInput));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            trackResult.innerHTML = "<span style='color:#dc2626;'>Order not found! Please check your Tracking ID.</span>";
        } else {
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const steps = [
                    "Order Submitted",
                    "Order Confirmation by Owner",
                    "Printing",
                    "Out for Delivery",
                    "Delivery Successful"
                ];
                const currentIdx = steps.indexOf(data.status);

                let stepsHtml = steps.map((step, idx) => {
                    const isDone = idx <= currentIdx;
                    return `<div style="display:flex; align-items:center; gap:10px; margin-bottom:8px; color:${isDone ? '#059669' : '#94a3b8'}; font-weight:${isDone ? '600' : '400'};">
                        <i class="fa-solid ${isDone ? 'fa-circle-check' : 'fa-circle'}"></i>
                        <span>${step}</span>
                    </div>`;
                }).join("");
                
                trackResult.innerHTML = `
                    <div style="background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); text-align: left; max-width: 500px; margin: 15px auto 0;">
                        <h3 style="color: #0f172a; margin-bottom: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Order Details (${data.trackingId})</h3>
                        <p style="margin-bottom:4px;"><strong>Service:</strong> ${data.serviceName} (Qty: ${data.quantity})</p>
                        <p style="margin-bottom:12px;"><strong>Customer:</strong> ${data.customerName}</p>
                        <div style="background:#f8fafc; padding:12px; border-radius:8px;">
                            ${stepsHtml}
                        </div>
                    </div>
                `;
            });
        }
    } catch(err) {
        trackResult.innerHTML = `<span style='color:#dc2626;'>Error: ${err.message}</span>`;
    }
}
window.trackOrder = trackOrder;

const callbackForm = document.getElementById("callbackForm");
if (callbackForm) {
    callbackForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("names").value.trim();
        const num = document.getElementById("number").value.trim();

        const message = `*Callback Request - Best To Best Computer*%0A` +
                        `*Name:* ${name}%0A` +
                        `*Mobile:* ${num}%0A` +
                        `Please call me back regarding a service.`;

        window.open(`https://wa.me/${shopWhatsApp}?text=${message}`, "_blank");
        callbackForm.reset();
    });
}