import fs from 'fs';

// class myWriteStream {
//     constructor (path, options){
//         this.buff = Buffer.alloc(0);
//         this.options = {
//             highWaterMark: 16 * 1024
//         };
//         this.fd = fs.openSync(path, "w");
//         if(options?.highWaterMark){
//             this.options = {
//                 highWaterMark: options.highWaterMark
//             };
//         }
//     }
//     write(chunk){
//         const newBuff = Buffer.from(chunk);
//         this.buff = Buffer.concat([this.buff, newBuff]);
//         if(this.buff.byteLength >= this.options.highWaterMark){
//             fs.writeSync(this.fd, this.buff)
//             this.buff = Buffer.alloc(0);
//         }
//     }
//     end(){
//         if(this.buff.byteLength > 0){
//             fs.writeSync(this.fd, this.buff);
//         }
//         fs.closeSync(this.fd);
//     }
// }

// const writeStream = new myWriteStream("text.txt");
// console.time();

// for(let i = 1; i <= 100000; i++){
//     writeStream.write(`${i}, `)
// }

// writeStream.end();
// console.timeEnd();

// default: 535.702ms (Still High because maybe of many syscalls & Concating and Buffer frequently)

class myWriteStream {
    constructor (path, options){
        this.fd = fs.openSync(path, "w");
        if(options?.highWaterMark){
            this.options = {
                highWaterMark: options.highWaterMark
            };
        } else {
            this.options = {
                highWaterMark: 16 * 1024
            };
        }
        this.buff = Buffer.allocUnsafe(this.options.highWaterMark);
        this.offset = 0;
    }
    write(chunk){
        const bytesWritten = this.buff.write(chunk, this.offset);
        this.offset += bytesWritten;
        if(this.buff.byteLength === this.offset){
            fs.writeSync(this.fd, this.buff, 0, this.offset);
            this.offset = 0;
        }
    }
    end(){
        if(this.offset > 0){
            fs.writeSync(this.fd, this.buff, 0, this.offset);
        }
        fs.closeSync(this.fd);
    }
}

const writeStream = new myWriteStream("text.txt");
console.time();

for(let i = 1; i <= 100000; i++){
    writeStream.write(`${i}, `)
}

writeStream.end();
console.timeEnd();

// default: 14.392ms (Huge Dufference - Preallocating Buffer and then using it)