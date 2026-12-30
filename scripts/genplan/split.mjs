import {createRequire} from "module"; const sharp=createRequire(import.meta.url)("sharp");
await sharp("osn.jpg",{limitInputPixels:false,sequentialRead:true}).png({compressionLevel:1}).tile({size:1024,overlap:0,depth:"one",layout:"dz"}).toFile("t.dz");
