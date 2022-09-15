import io from 'socket.io-client';
import {NODE_API} from 'constants/index';
const socket = io(NODE_API);
export default (state = socket) => {
  return state;
};
