const loginForm = document.getElementById("login-form");
const formMessage = document.getElementById("form-message");
const submitButton = document.getElementById("submit-button");
const passwordInput = document.getElementById("password");
const passwordToggle = document.getElementById("password-toggle");

passwordToggle.addEventListener("click", () => {
    const showPassword = passwordInput.type === "password";
    passwordInput.type = showPassword ? "text" : "password";
    passwordToggle.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
    passwordToggle.setAttribute("aria-pressed", String(showPassword));
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formMessage.textContent = "";

    if (!loginForm.reportValidity()) {
        return;
    }

    submitButton.disabled = true;
    submitButton.querySelector(".button-label").textContent = "Signing in…";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: loginForm.elements.email.value,
                password: loginForm.elements.password.value
            })
        });
        const result = await response.json();

        if (!response.ok) {
            formMessage.textContent = result.message || "Unable to sign in. Please try again.";
            return;
        }

        sessionStorage.setItem("agroconnect_token", result.token);
        sessionStorage.setItem("agroconnect_user", JSON.stringify(result.user));
        const dashboardByRole = {
            admin: "/dashboard/admin.html",
            farmer: "/dashboard/farmer.html",
            officer: "/dashboard/officer.html"
        };
        window.location.assign(dashboardByRole[result.user.role] || "/");
    } catch {
        formMessage.textContent = "We couldn’t reach AgroConnect. Check your connection and try again.";
    } finally {
        submitButton.disabled = false;
        submitButton.querySelector(".button-label").textContent = "Sign in";
    }
});