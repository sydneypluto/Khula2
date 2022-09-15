import {NODE_API, PLATFORM_ID} from '../constants';
import io from 'socket.io-client';
const socket = io(NODE_API);

/**
 * Class to handle the socket services
 */
export default class SocketService {
  private static socket: any;

  /**
   * Set up project socket reference
   * @param {any} socketRef
   */
  static setupSocket() {
    this.socket = socket;
  }
  static getSocket() {
    return this.socket;
  }
  /**
   * Set a socket event listener
   * @param {string} event
   * @param {function} callback
   */
  static on(event: string, callback?: (params: any) => any) {
    if (this.socket) {
      console.log(event, callback);
      this.socket.on(event, callback);
    }
  }

  /**
   * Unset a socket event listener
   * @param {string} event
   */
  static off(event: string) {
    if (this.socket) {
      this.socket.off(event);
    }
  }

  /**
   * Emitting socket events
   * @param {string} event
   * @param {any} data
   */
  static emit(event: string, data?: any) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  /**
   * Emitting online event
   * @param {string} token
   */
  static setOnline(token: string) {
    if (this.socket) {
      this.emit('onlineUser', {token, channel: PLATFORM_ID});
      this.on('connect', () => {
        console.log('W', 'We are connected');
        console.log(this.socket);
        this.emit('onlineUser', {token, channel: PLATFORM_ID});
      });
    }
  }
}
