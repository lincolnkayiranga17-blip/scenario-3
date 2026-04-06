const form = document.getElementById('carForm');
const tableBody = document.getElementById('carTableBody');
const message = document.getElementById('message');
const refreshButton = document.getElementById('refreshButton');
const cancelEditButton = document.getElementById('cancelEditButton');
const formTitle = document.getElementById('formTitle');
const formSubtitle = document.getElementById('formSubtitle');
const submitButton = document.getElementById('submitButton');
const plateNumberInput = document.getElementById('PlateNumber');
const carTypeInput = document.getElementById('CarType');
const carSizeInput = document.getElementById('CarSize');
const driverNameInput = document.getElementById('DriverName');
const phoneNumberInput = document.getElementById('PhoneNumber');

let editingPlateNumber = null;

function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? '#a33b2b' : '#155346';
}

function setFormMode() {
    const isEditing = Boolean(editingPlateNumber);

    formTitle.textContent = isEditing ? 'Edit Car' : 'Add a Car';
    formSubtitle.textContent = isEditing
        ? `Update the details for ${editingPlateNumber}.`
        : 'Create a new record in the Car table.';
    submitButton.textContent = isEditing ? 'Save Changes' : 'Add Car';
    cancelEditButton.classList.toggle('hidden', !isEditing);
    plateNumberInput.readOnly = isEditing;
}

function resetForm() {
    editingPlateNumber = null;
    form.reset();
    setFormMode();
}

function renderEmptyState() {
    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="empty-state">No cars found. Add one using the form above.</td>
        </tr>
    `;
}

async function loadCars() {
    try {
        const response = await fetch('/cars');
        if (!response.ok) {
            throw new Error('Failed to load cars');
        }

        const cars = await response.json();
        tableBody.innerHTML = '';

        if (!cars.length) {
            renderEmptyState();
            return;
        }

        cars.forEach((car) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${car.PlateNumber}</td>
                <td>${car.CarType}</td>
                <td>${car.CarSize}</td>
                <td>${car.DriverName}</td>
                <td>${car.PhoneNumber}</td>
                <td>
                    <div class="action-group">
                        <button
                            type="button"
                            class="secondary edit"
                            data-action="edit"
                            data-plate="${car.PlateNumber}"
                            data-type="${car.CarType}"
                            data-size="${car.CarSize}"
                            data-driver="${car.DriverName}"
                            data-phone="${car.PhoneNumber}"
                        >
                            Edit
                        </button>
                        <button type="button" class="delete" data-action="delete" data-plate="${car.PlateNumber}">
                            Delete
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        renderEmptyState();
        showMessage(error.message, true);
    }
}

async function submitCar(event) {
    event.preventDefault();

    const car = {
        PlateNumber: plateNumberInput.value.trim(),
        CarType: carTypeInput.value.trim(),
        CarSize: carSizeInput.value.trim(),
        DriverName: driverNameInput.value.trim(),
        PhoneNumber: phoneNumberInput.value.trim()
    };

    try {
        const isEditing = Boolean(editingPlateNumber);
        const url = isEditing ? `/cars/${encodeURIComponent(editingPlateNumber)}` : '/cars';
        const method = isEditing ? 'PUT' : 'POST';
        const payload = isEditing
            ? {
                CarType: car.CarType,
                CarSize: car.CarSize,
                DriverName: car.DriverName,
                PhoneNumber: car.PhoneNumber
            }
            : car;

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(isEditing ? 'Failed to update car' : 'Failed to add car');
        }

        const successMessage = isEditing
            ? `Car ${editingPlateNumber} updated successfully.`
            : 'Car added successfully.';

        resetForm();
        showMessage(successMessage);
        await loadCars();
    } catch (error) {
        showMessage(error.message, true);
    }
}

function startEdit(button) {
    editingPlateNumber = button.dataset.plate;
    plateNumberInput.value = button.dataset.plate;
    carTypeInput.value = button.dataset.type;
    carSizeInput.value = button.dataset.size;
    driverNameInput.value = button.dataset.driver;
    phoneNumberInput.value = button.dataset.phone;
    setFormMode();
    showMessage(`Editing car ${editingPlateNumber}.`);
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function deleteCar(plateNumber) {
    try {
        const response = await fetch(`/cars/${encodeURIComponent(plateNumber)}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete car');
        }

        showMessage(`Car ${plateNumber} deleted.`);
        await loadCars();
    } catch (error) {
        showMessage(error.message, true);
    }
}

form.addEventListener('submit', submitCar);
refreshButton.addEventListener('click', loadCars);
cancelEditButton.addEventListener('click', () => {
    resetForm();
    showMessage('Edit cancelled.');
});

tableBody.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) {
        return;
    }

    if (button.dataset.action === 'edit') {
        startEdit(button);
        return;
    }

    if (button.dataset.action === 'delete') {
        deleteCar(button.dataset.plate);
    }
});

setFormMode();
loadCars();
