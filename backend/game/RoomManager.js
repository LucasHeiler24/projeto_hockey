'use strict';
const crypto = require('crypto');
const { Room } = require('./Room');

// Sem caracteres ambíguos: 0/O, 1/I/L
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

class RoomManager {
  constructor({ codeLength = 5, maxRooms = 500 } = {}) {
    this.codeLength = codeLength;
    this.maxRooms = maxRooms;
    this.rooms = new Map();
  }

  static normalizeCode(code) {
    return String(code ?? '').trim().toUpperCase();
  }

  get size() {
    return this.rooms.size;
  }

  generateCode() {
    for (;;) {
      let code = '';
      for (let i = 0; i < this.codeLength; i++) {
        code += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
  }

  /** @returns {Room|null} null quando o limite de salas foi atingido */
  create() {
    if (this.rooms.size >= this.maxRooms) return null;
    const code = this.generateCode();
    const room = new Room(code, { onEmpty: r => this.rooms.delete(r.code) });
    this.rooms.set(code, room);
    return room;
  }

  get(code) {
    return this.rooms.get(RoomManager.normalizeCode(code)) || null;
  }
}

module.exports = { RoomManager, CODE_ALPHABET };
