// Rules for administrators who manage the slots.
const ApiError = require('../errors/ApiError');

const DESIGNATIONS = ['STUDENT', 'STAFF'];
const STATUSES = ['AVAILABLE', 'OCCUPIED'];
const DUPLICATE = 'P2002';

class AdminService {
  constructor({ slots, areas }) {
    this.slots = slots;
    this.areas = areas;
  }

  async addSlot(admin, input) {
    const data = await this.#validate(input);
    return toView(await this.#rejectDuplicate(this.slots.create(data, admin.id)));
  }

  async updateSlot(admin, slotId, input) {
    await this.#getSlot(slotId);
    const data = await this.#validate(input);
    return toView(await this.#rejectDuplicate(this.slots.update(slotId, data, admin.id)));
  }

  async removeSlot(admin, slotId, confirmed) {
    const slot = await this.#getSlot(slotId);
    if (slot.status === 'OCCUPIED' && !confirmed) {
      throw new ApiError(409, 'CONFIRM_REQUIRED', 'This slot is occupied. Confirm to remove it anyway');
    }
    await this.slots.remove(slotId, admin.id);
  }

  async setStatus(admin, slotId, status) {
    if (!STATUSES.includes(status)) {
      throw new ApiError(400, 'INVALID_STATUS', 'Status must be AVAILABLE or OCCUPIED');
    }
    const slot = await this.#getSlot(slotId);
    if (slot.status === status) return toView(slot);
    return toView(await this.slots.setStatus(slotId, status, admin.id));
  }

  async #getSlot(slotId) {
    const slot = await this.slots.findById(slotId);
    if (!slot) throw new ApiError(404, 'SLOT_NOT_FOUND', 'Slot not found');
    return slot;
  }

  async #validate({ areaId, slotNumber, designation }) {
    const cleanNumber = String(slotNumber ?? '').trim().toUpperCase();
    if (!cleanNumber || cleanNumber.length > 10) {
      throw new ApiError(400, 'INVALID_SLOT_NUMBER', 'Slot number must be 1 to 10 characters');
    }
    if (!DESIGNATIONS.includes(designation)) {
      throw new ApiError(400, 'INVALID_DESIGNATION', 'Designation must be STUDENT or STAFF');
    }
    if (!Number.isInteger(areaId) || !(await this.areas.findById(areaId))) {
      throw new ApiError(400, 'INVALID_AREA', 'Choose an existing parking area');
    }
    return { areaId, slotNumber: cleanNumber, designation };
  }

  async #rejectDuplicate(saving) {
    try {
      return await saving;
    } catch (error) {
      if (error.code === DUPLICATE) {
        throw new ApiError(409, 'DUPLICATE_SLOT', 'Slot number already exists in this area');
      }
      throw error;
    }
  }
}

function toView(slot) {
  return {
    id: slot.id,
    slotNumber: slot.slotNumber,
    areaId: slot.areaId,
    areaName: slot.area.name,
    designation: slot.designation,
    status: slot.status,
  };
}

module.exports = AdminService;
