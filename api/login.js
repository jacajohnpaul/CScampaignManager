const roleSelect = document.getElementById('role');
const adminFields = document.getElementById('adminFields');
const agentFields = document.getElementById('agentFields');
const loginBtn = document.getElementById('loginBtn');

// Show/Hide fields based on role selection
roleSelect.addEventListener('change', function () {
  if (this.value === 'admin') {
    adminFields.classList.remove('hidden');
    agentFields.classList.add('hidden');
  } else if (this.value === 'agent') {
    agentFields.classList.remove('hidden');
    adminFields.classList.add('hidden');
  } else {
    adminFields.classList.add('hidden');
    agentFields.classList.add('hidden');
  }
});

// Handle login button click
loginBtn.addEventListener('click', async function () {
  const role = roleSelect.value;

  if (!role) {
    alert('⚠️ Please select a role!');
    return;
  }

  if (role === 'admin') {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
      alert('⚠️ Please enter both username and password!');
      return;
    }

    /** -------------------
     * OPTION 1: Frontend Demo
     * ------------------- */
    if (username === "admin" && password === "1234") {
      alert(`✅ Admin login successful!\nWelcome ${username}`);
      // Example redirect
      window.location.href = "admin-dashboard.html";
      return;
    } else {
      alert("❌ Invalid Admin credentials!");
      return;
    }

    /** -------------------
     * OPTION 2: Backend (Uncomment if you have login.php)
     * ------------------- */
    /*
    try {
      const response = await fetch("login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, username, password })
      });
      const result = await response.json();

      if (result.success) {
        alert(`✅ ${role.toUpperCase()} login successful!`);
        window.location.href = role === 'admin' ? "admin-dashboard.html" : "agent-dashboard.html";
      } else {
        alert("❌ Login failed: " + result.message);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("⚠️ Server error. Please try again.");
    }
    */
  }

  else if (role === 'agent') {
    const agentName = document.getElementById('agentName').value.trim();

    if (!agentName) {
      alert('⚠️ Please enter your name!');
      return;
    }

    alert(`✅ Agent login successful!\nWelcome ${agentName}`);
    // Example redirect
    window.location.href = "agent.html";
  }
});
