import {PLATFORM_ID, NODE_API} from '../constants';
import io from 'socket.io-client';

const socketIo = io(NODE_API);
/**
 * Class to handle the socket services
 */
export default class SocketService {
  private static socket: any = socketIo;

  /**
   * Set up project socket reference
   * @param {any} socketRef
   */
  static setupSocket(socketRef: any) {
    this.socket = socketRef;
  }

  /**
   * Set a socket event listener
   * @param {string} event
   * @param {function} callback
   */
  static on(event: string, callback?: (params: any) => any) {
    if (this.socket) {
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
        this.emit('onlineUser', {token, channel: PLATFORM_ID});
      });
    }
  }
}
