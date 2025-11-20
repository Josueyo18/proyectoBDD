// Verificar autenticación
const token = localStorage.getItem('userToken');
if (!token) {
    alert('Debes iniciar sesión para acceder a esta página.');
    window.location.href = './index.html';
}

const API_URL = 'http://localhost:3000/api';

// Variables para el modal de edición de cuenta
let editingCuentaId = null;

// Variables para el modal de edición de usuario
let editingUsuarioId = null;

// Variables para el modal de confirmación
let deleteType = null;
let deleteId = null;
// Variables para empresas
let editingEmpresaId = null;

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

// ========== FUNCIONES PARA CUENTAS ==========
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
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: #aaa;">No hay cuentas registradas</td></tr>';
        return;
    }

    tbody.innerHTML = cuentas.map(cuenta => `
        <tr>
            <td>${cuenta.id}</td>
            <td>${cuenta.codigo}</td>
            <td>${cuenta.descripcion}</td>
            <td>${cuenta.tipo}</td>
            <td>${cuenta.naturaleza}</td>
            <td>${cuenta.empresa_nombre ? cuenta.empresa_nombre : '-'}</td>
            <td>${cuenta.situacion_financiera}</td>
            <td>
                <span class="status-badge ${cuenta.estado === 1 ? 'status-active' : 'status-inactive'}">
                    ${cuenta.estado === 1 ? 'Activa' : 'Inactiva'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="openEditCuentaModal(${cuenta.id}, '${cuenta.codigo}', '${cuenta.descripcion}', '${cuenta.tipo}', '${cuenta.naturaleza}', '${cuenta.situacion_financiera}')">Editar</button>
                    <button class="delete-btn" onclick="openConfirmDelete('cuenta', ${cuenta.id}, ${cuenta.estado})">${cuenta.estado === 1 ? 'Desactivar' : 'Activar'}</button>
                </div>
            </td>
        </tr>
    `).join('');
}

async function createCuenta() {
    const codigo = document.getElementById('cuentaCodigo').value.trim();
    const descripcion = document.getElementById('cuentaDescripcion').value.trim();
    const tipo = document.getElementById('cuentaTipo').value.trim();
    const naturaleza = document.getElementById('cuentaNaturaleza').value.trim();
    const id_empresa = document.getElementById('cuentaEmpresa') ? document.getElementById('cuentaEmpresa').value.trim() : null;
    const situacion_financiera = document.getElementById('cuentaSituacion').value.trim();

    if (!codigo || !descripcion || !tipo || !naturaleza || !situacion_financiera) {
        showMessage('cuentasMessage', 'Por favor completa todos los campos', 'error');
        return;
    }

    try {
        const body = { codigo, descripcion, tipo, naturaleza, situacion_financiera };
        if (id_empresa) body.id_empresa = id_empresa;

        const response = await fetch(`${API_URL}/cuentas`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        showMessage('cuentasMessage', 'Cuenta creada exitosamente', 'success');
        document.getElementById('cuentaCodigo').value = '';
        document.getElementById('cuentaDescripcion').value = '';
        document.getElementById('cuentaTipo').value = '';
        document.getElementById('cuentaNaturaleza').value = '';
    if (document.getElementById('cuentaEmpresa')) document.getElementById('cuentaEmpresa').value = '';
        document.getElementById('cuentaSituacion').value = '';
        loadCuentas();
    } catch (error) {
        console.error('Error:', error);
        showMessage('cuentasMessage', `Error: ${error.message}`, 'error');
    }
}

function openEditCuentaModal(id, codigo, descripcion, tipo, naturaleza, situacion_financiera) {
    editingCuentaId = id;
    document.getElementById('editCuentaCodigo').value = codigo;
    document.getElementById('editCuentaDescripcion').value = descripcion;
    document.getElementById('editCuentaTipo').value = tipo;
    document.getElementById('editCuentaNaturaleza').value = naturaleza;
    document.getElementById('editCuentaSituacion').value = situacion_financiera;
    // set empresa if available (empresa select might be present)
    if (document.getElementById('editCuentaEmpresa')) {
        // try to fetch the cuenta to get empresa_id (we can call API /cuentas/:id)
        fetch(`${API_URL}/cuentas/${id}`, { method: 'GET', headers: getAuthHeader() })
            .then(r => r.json())
            .then(data => {
                if (data && data.data && data.data.empresa_id) {
                    document.getElementById('editCuentaEmpresa').value = data.data.empresa_id;
                } else {
                    document.getElementById('editCuentaEmpresa').value = '';
                }
            }).catch(() => {});
    }
    document.getElementById('editCuentaModal').style.display = 'block';
}

async function saveCuentaChanges() {
    if (editingCuentaId === null) return;

    const codigo = document.getElementById('editCuentaCodigo').value.trim();
    const descripcion = document.getElementById('editCuentaDescripcion').value.trim();
    const tipo = document.getElementById('editCuentaTipo').value.trim();
    const naturaleza = document.getElementById('editCuentaNaturaleza').value.trim();
    const situacion_financiera = document.getElementById('editCuentaSituacion').value.trim();
    const id_empresa = document.getElementById('editCuentaEmpresa') ? document.getElementById('editCuentaEmpresa').value.trim() : null;

    if (!codigo || !descripcion || !tipo || !naturaleza || !situacion_financiera) {
        alert('Por favor completa todos los campos');
        return;
    }

    try {
        const body = { codigo, descripcion, tipo, naturaleza, situacion_financiera };
        if (id_empresa) body.id_empresa = id_empresa;

        const response = await fetch(`${API_URL}/cuentas/${editingCuentaId}`, {
            method: 'PUT',
            headers: getAuthHeader(),
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        showMessage('cuentasMessage', 'Cuenta actualizada exitosamente', 'success');
        document.getElementById('editCuentaModal').style.display = 'none';
        loadCuentas();
    } catch (error) {
        console.error('Error:', error);
        showMessage('cuentasMessage', `Error: ${error.message}`, 'error');
    }
}

// ========== FUNCIONES PARA USUARIOS ==========
async function loadUsuarios() {
    try {
        const response = await fetch(`${API_URL}/usuarios`, {
            method: 'GET',
            headers: getAuthHeader()
        });

        if (!response.ok) {
            throw new Error('Error al obtener usuarios');
        }

        const result = await response.json();
        displayUsuarios(result.data);
    } catch (error) {
        console.error('Error:', error);
        showMessage('usuariosMessage', 'Error al cargar usuarios', 'error');
    }
}

function displayUsuarios(usuarios) {
    const tbody = document.getElementById('usuariosTable');
    
    if (usuarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #aaa;">No hay usuarios registrados</td></tr>';
        return;
    }

    tbody.innerHTML = usuarios.map(usuario => {
        const buttonText = usuario.estado === 1 ? 'Desactivar' : 'Activar';
        return `
        <tr>
            <td>${usuario.id}</td>
            <td>${usuario.user}</td>
            <td>${usuario.rol}</td>
            <td>
                <span class="status-badge ${usuario.estado === 1 ? 'status-active' : 'status-inactive'}">
                    ${usuario.estado === 1 ? 'Activo' : 'Inactivo'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="openEditUsuarioModal(${usuario.id}, '${usuario.user}', '${usuario.rol}')">Editar</button>
                    <button class="delete-btn" onclick="openConfirmDelete('usuario', ${usuario.id}, ${usuario.estado})">${buttonText}</button>
                </div>
            </td>
        </tr>
        `;
    }).join('');
}

function openEditUsuarioModal(id, user, rol) {
    editingUsuarioId = id;
    document.getElementById('editUsuarioName').value = user;
    document.getElementById('editUsuarioRol').value = rol;
    document.getElementById('editUsuarioModal').style.display = 'block';
}

async function saveUsuarioChanges() {
    if (editingUsuarioId === null) return;

    const user = document.getElementById('editUsuarioName').value.trim();
    const rol = document.getElementById('editUsuarioRol').value.trim();

    if (!user || !rol) {
        alert('Por favor completa todos los campos');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/usuarios/${editingUsuarioId}`, {
            method: 'PUT',
            headers: getAuthHeader(),
            body: JSON.stringify({ user, rol })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        showMessage('usuariosMessage', 'Usuario actualizado exitosamente', 'success');
        document.getElementById('editUsuarioModal').style.display = 'none';
        loadUsuarios();
    } catch (error) {
        console.error('Error:', error);
        showMessage('usuariosMessage', `Error: ${error.message}`, 'error');
    }
}

// ========== FUNCIONES PARA ELIMINACIÓN ==========
function openConfirmDelete(type, id, estado = null) {
    deleteType = type;
    deleteId = id;

    let message = '';
    if (type === 'cuenta') {
        message = estado === 1 ? '¿Deseas desactivar esta cuenta?' : '¿Deseas activar esta cuenta?';
    } else if (type === 'usuario') {
        // Si estado es 1 (activo), preguntar si desactivar; si es 0 (inactivo), preguntar si activar
        message = estado === 1 
            ? '¿Deseas desactivar este usuario?' 
            : '¿Deseas activar este usuario?';
    }

    document.getElementById('confirmMessage').textContent = message;
    document.getElementById('confirmDeleteModal').style.display = 'block';
}

async function confirmDelete() {
    if (!deleteType || !deleteId) return;

    const endpoint = deleteType === 'cuenta' ? 'cuentas' : (deleteType === 'usuario' ? 'usuarios' : 'empresas');

    try {
        const response = await fetch(`${API_URL}/${endpoint}/${deleteId}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

    const messageEl = deleteType === 'cuenta' ? 'cuentasMessage' : (deleteType === 'usuario' ? 'usuariosMessage' : 'empresasMessage');
        const result = await response.json();
        showMessage(messageEl, result.message, 'success');

        document.getElementById('confirmDeleteModal').style.display = 'none';
        
        if (deleteType === 'cuenta') {
            loadCuentas();
        } else if (deleteType === 'usuario') {
            loadUsuarios();
        } else {
            loadEmpresas();
        }
    } catch (error) {
        console.error('Error:', error);
        const messageEl = deleteType === 'cuenta' ? 'cuentasMessage' : (deleteType === 'usuario' ? 'usuariosMessage' : 'empresasMessage');
        showMessage(messageEl, `Error: ${error.message}`, 'error');
    }
}

// ========== FUNCIONES PARA EMPRESAS ==========
async function loadEmpresas() {
    try {
        const response = await fetch(`${API_URL}/empresas`, { method: 'GET', headers: getAuthHeader() });
        if (!response.ok) throw new Error('Error al obtener empresas');
        const result = await response.json();
        displayEmpresas(result.data || []);
        // llenar selects para cuentas
        const selectIds = ['cuentaEmpresa', 'editCuentaEmpresa'];
        selectIds.forEach(id => {
            const sel = document.getElementById(id);
            if (!sel) return;
            sel.innerHTML = '<option value="">Seleccione empresa</option>' + (result.data || []).map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
        });
    } catch (error) {
        console.error('Error:', error);
        showMessage('empresasMessage', 'Error al cargar empresas', 'error');
    }
}

function displayEmpresas(empresas) {
    const tbody = document.getElementById('empresasTable');
    if (empresas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #aaa;">No hay empresas registradas</td></tr>';
        return;
    }

    tbody.innerHTML = empresas.map(emp => `
        <tr>
            <td>${emp.id}</td>
            <td>${emp.nombre}</td>
            <td>${emp.razon_social}</td>
            <td>${emp.identificacion}</td>
            <td>${emp.detalle || ''}</td>
            <td>
                <span class="status-badge ${emp.estado === 1 ? 'status-active' : 'status-inactive'}">
                    ${emp.estado === 1 ? 'Activa' : 'Inactiva'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="openEditEmpresaModal(${emp.id}, '${(emp.nombre||'').replace(/'/g, "\'")}', '${(emp.razon_social||'').replace(/'/g, "\'")}', '${(emp.identificacion||'').replace(/'/g, "\'")}', '${(emp.detalle||'').replace(/'/g, "\'")}')">Editar</button>
                    <button class="delete-btn" onclick="openConfirmDelete('empresa', ${emp.id}, ${emp.estado})">${emp.estado === 1 ? 'Desactivar' : 'Activar'}</button>
                </div>
            </td>
        </tr>
    `).join('');
}

async function createEmpresa() {
    const nombre = document.getElementById('empresaNombre').value.trim();
    const razon_social = document.getElementById('empresaRazon').value.trim();
    const identificacion = document.getElementById('empresaIdentificacion').value.trim();
    const detalle = document.getElementById('empresaDetalle').value.trim();

    if (!nombre || !razon_social || !identificacion) {
        showMessage('empresasMessage', 'Por favor completa los campos requeridos', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/empresas`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify({ nombre, razon_social, identificacion, detalle })
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Error al crear empresa');
        }

        showMessage('empresasMessage', 'Empresa creada exitosamente', 'success');
        document.getElementById('empresaNombre').value = '';
        document.getElementById('empresaRazon').value = '';
        document.getElementById('empresaIdentificacion').value = '';
        document.getElementById('empresaDetalle').value = '';
        loadEmpresas();
    } catch (error) {
        console.error('Error:', error);
        showMessage('empresasMessage', `Error: ${error.message}`, 'error');
    }
}

function openEditEmpresaModal(id, nombre, razon, identificacion, detalle) {
    editingEmpresaId = id;
    document.getElementById('editEmpresaNombre').value = nombre || '';
    document.getElementById('editEmpresaRazon').value = razon || '';
    document.getElementById('editEmpresaIdentificacion').value = identificacion || '';
    document.getElementById('editEmpresaDetalle').value = detalle || '';
    document.getElementById('editEmpresaModal').style.display = 'block';
}

async function saveEmpresaChanges() {
    if (editingEmpresaId === null) return;
    const nombre = document.getElementById('editEmpresaNombre').value.trim();
    const razon_social = document.getElementById('editEmpresaRazon').value.trim();
    const identificacion = document.getElementById('editEmpresaIdentificacion').value.trim();
    const detalle = document.getElementById('editEmpresaDetalle').value.trim();

    if (!nombre || !razon_social || !identificacion) {
        alert('Por favor completa todos los campos');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/empresas/${editingEmpresaId}`, {
            method: 'PUT',
            headers: getAuthHeader(),
            body: JSON.stringify({ nombre, razon_social, identificacion, detalle })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Error al actualizar empresa');
        }

        showMessage('empresasMessage', 'Empresa actualizada exitosamente', 'success');
        document.getElementById('editEmpresaModal').style.display = 'none';
        loadEmpresas();
    } catch (error) {
        console.error('Error:', error);
        showMessage('empresasMessage', `Error: ${error.message}`, 'error');
    }
}

// ========== EVENT LISTENERS ==========
document.addEventListener('DOMContentLoaded', function() {
    // Cargar datos iniciales
    loadCuentas();
    loadUsuarios();
    loadEmpresas();

    // Botones de crear y actualizar cuentas
    document.getElementById('createCuentaBtn').addEventListener('click', createCuenta);
    document.getElementById('refreshCuentasBtn').addEventListener('click', loadCuentas);

    // Modales de cuentas
    document.getElementById('closeCuentaModal').addEventListener('click', () => {
        document.getElementById('editCuentaModal').style.display = 'none';
    });
    document.getElementById('closeCuentaModalBtn').addEventListener('click', () => {
        document.getElementById('editCuentaModal').style.display = 'none';
    });
    document.getElementById('saveCuentaChangesBtn').addEventListener('click', saveCuentaChanges);

    // Modales de usuarios
    document.getElementById('closeUsuarioModal').addEventListener('click', () => {
        document.getElementById('editUsuarioModal').style.display = 'none';
    });
    document.getElementById('closeUsuarioModalBtn').addEventListener('click', () => {
        document.getElementById('editUsuarioModal').style.display = 'none';
    });
    document.getElementById('saveUsuarioChangesBtn').addEventListener('click', saveUsuarioChanges);

    // Modal de confirmación
    document.getElementById('closeConfirmModal').addEventListener('click', () => {
        document.getElementById('confirmDeleteModal').style.display = 'none';
    });
    document.getElementById('cancelDeleteBtn').addEventListener('click', () => {
        document.getElementById('confirmDeleteModal').style.display = 'none';
    });
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);

    // Botones y modales de empresas
    const createEmpBtn = document.getElementById('createEmpresaBtn');
    if (createEmpBtn) createEmpBtn.addEventListener('click', createEmpresa);
    const refreshEmpBtn = document.getElementById('refreshEmpresasBtn');
    if (refreshEmpBtn) refreshEmpBtn.addEventListener('click', loadEmpresas);

    document.getElementById('closeEmpresaModal')?.addEventListener('click', () => {
        document.getElementById('editEmpresaModal').style.display = 'none';
    });
    document.getElementById('closeEmpresaModalBtn')?.addEventListener('click', () => {
        document.getElementById('editEmpresaModal').style.display = 'none';
    });
    document.getElementById('saveEmpresaChangesBtn')?.addEventListener('click', saveEmpresaChanges);

    // Botón de cerrar sesión
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('userToken');
        alert('Sesión cerrada');
        window.location.href = './index.html';
    });
});

// Cerrar modales al hacer clic fuera de ellos
window.addEventListener('click', (event) => {
    const editCuentaModal = document.getElementById('editCuentaModal');
    const editUsuarioModal = document.getElementById('editUsuarioModal');
    const confirmDeleteModal = document.getElementById('confirmDeleteModal');
    const editEmpresaModal = document.getElementById('editEmpresaModal');

    if (event.target === editCuentaModal) {
        editCuentaModal.style.display = 'none';
    }
    if (event.target === editUsuarioModal) {
        editUsuarioModal.style.display = 'none';
    }
    if (event.target === confirmDeleteModal) {
        confirmDeleteModal.style.display = 'none';
    }
    if (event.target === editEmpresaModal) {
        editEmpresaModal.style.display = 'none';
    }
});
