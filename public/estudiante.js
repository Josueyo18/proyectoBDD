// Verificar autenticación
const token = localStorage.getItem('userToken');
if (!token) {
    alert('Debes iniciar sesión para acceder a esta página.');
    window.location.href = './index.html';
}

const API_URL = 'http://localhost:3000/api';

// ========== FUNCIONES AUXILIARES ==========
function showMessage(elementId, message, type) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = message;
    messageEl.className = `message ${type}`;
    
    setTimeout(() => {
        messageEl.classList.remove('success', 'error');
    }, 5000);
}

function getAuthHeader() {
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}

// ========== FUNCIONES PARA CUENTAS (SOLO LECTURA) ==========
async function loadCuentas() {
    try {
        const response = await fetch(`${API_URL}/cuentas`, {
            method: 'GET',
            headers: getAuthHeader()
        });

        if (!response.ok) {
            throw new Error('Error al obtener cuentas');
        }

        const result = await response.json();
        displayCuentas(result.data);
    } catch (error) {
        console.error('Error:', error);
        showMessage('cuentasMessage', 'Error al cargar cuentas', 'error');
    }
}

function displayCuentas(cuentas) {
    const tbody = document.getElementById('cuentasTable');
    
    if (cuentas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #aaa;">No hay cuentas disponibles</td></tr>';
        return;
    }

    tbody.innerHTML = cuentas.map(cuenta => `
        <tr>
            <td>${cuenta.id}</td>
            <td>${cuenta.codigo}</td>
            <td>${cuenta.descripcion}</td>
            <td>${cuenta.tipo}</td>
            <td>${cuenta.naturaleza}</td>
            <td>${cuenta.situacion_financiera}</td>
            <td>
                <span class="status-badge ${cuenta.estado === 1 ? 'status-active' : 'status-inactive'}">
                    ${cuenta.estado === 1 ? 'Activa' : 'Inactiva'}
                </span>
            </td>
        </tr>
    `).join('');
}

// ========== EVENT LISTENERS ==========
document.addEventListener('DOMContentLoaded', function() {
    // Cargar datos iniciales
    loadCuentas();

    // Botón de actualizar cuentas
    document.getElementById('refreshCuentasBtn').addEventListener('click', loadCuentas);

    // Botón de cerrar sesión
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('userToken');
        alert('Sesión cerrada');
        window.location.href = './index.html';
    });
});
