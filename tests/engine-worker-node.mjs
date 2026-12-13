import {parentPort} from 'node:worker_threads';
globalThis.self={addEventListener:(_,fn)=>parentPort.on('message',data=>fn({data})),postMessage:data=>parentPort.postMessage(data)};
await import('../engine-worker.js');
