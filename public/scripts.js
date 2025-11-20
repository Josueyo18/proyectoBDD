// Animaciones
const container = document.querySelector(".container");
const btnSignIn = document.getElementById("btn-sign-in");
const btnSignUp = document.getElementById("btn-sign-up");

if (btnSignIn)
  btnSignIn.addEventListener("click", () =>
    container.classList.remove("toggle")
  );
if (btnSignUp)
  btnSignUp.addEventListener("click", () => container.classList.add("toggle"));

// Registro (cliente) — envía los datos al servidor mediante fetch
const signUpForm = document.querySelector(".sign-up");
if (signUpForm) {
  signUpForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const userInput = document.getElementById("user");
    const passInput = document.getElementById("pass");
    const passRepInput = document.getElementById("pass-rep");
    const rolSelect = document.getElementById("rol");

    const user = userInput?.value || "";
    const pass = passInput?.value || "";
    const passRep = passRepInput?.value || "";
    const rol = rolSelect?.value || "";

    if (user.trim() === "" || pass.trim() === "" || rol.trim() === "") {
      alert("Por favor, complete todos los campos.");
      return;
    }
    if (pass !== passRep) {
      alert("Las contraseñas no coinciden.");
      return;
    }

    const userData = {
      user: user,
      pass: pass,
      rol: rol,
      estado: 1,
    };

    try {
      const response = await fetch(
        "http://localhost:3000/api/usuarios/registro",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userData),
        }
      );

      const result = await response.json();

      if (response.ok) {
        alert(`¡Registro exitoso! Por favor, comuniquese con un docente o administrador para que active su cuenta ID: ${result.id}`);
      } else {
        // Manejar errores devueltos por Express (código 4xx o 5xx)
        alert(`Fallo en el registro: ${result.message}`);
      }
    } catch (error) {
      alert("Error de conexión con el servidor.");
    }
  });
}

//login
const signInForm = document.querySelector(".sign-in");
if (signInForm) {
  signInForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const userInput = document.getElementById("user-login");
    const passInput = document.getElementById("pass-login");

    const user = userInput?.value || "";
    const pass = passInput?.value || "";

    if (user.trim() === "" || pass.trim() === "") {
      alert("Por favor, complete todos los campos.");
      return;
    }
    const loginData = {
      user: user,
      pass: pass,
    };

    try {
      const response = await fetch("http://localhost:3000/api/usuarios/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      const result = await response.json();

      if (response.ok) {
        // 1. Guardar el token de sesión
        localStorage.setItem("userToken", result.token);

        // 2. Definir la redirección basada en el rol
        const userRol = result.rol.toLowerCase(); // Aseguramos minúsculas
        let redirectPage = "/login.html"; // Default si el rol no coincide

        if (userRol === "estudiante") {
          redirectPage = "./estudiante.html";
        } else if (userRol === "admin") {
          redirectPage = "./admin.html";
        } else if (userRol === "docente") {
          redirectPage = "./docente.html";
        }

        alert(`¡Inicio de sesión exitoso! Redirigiendo a ${redirectPage}`);
        // 3. Redirigir al usuario
        window.location.href = redirectPage;
      } else {
        // Manejar errores devueltos por Express (código 4xx o 5xx)
        alert(`Fallo en el registro: ${result.message}`);
      }
    } catch (error) {
      alert("Error de conexión con el servidor.");
    }
  });
}
