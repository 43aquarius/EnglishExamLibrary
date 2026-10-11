// 从混淆的 data-codec.js 提取 KEY_PARTS
const _0x5168_arr = ['zuTLEq','DMvSB3a','zgf0yq','AwqGyMe','AwqGzw4','DgLVBNm','AgfZ','C2fSDa','zcbLBNy','DeTLEq','C3rYAw4','zNjVBq','C3bSAxq','AwqGCge','A2rM','zw5Snq','tLnTA1y','CgfYC2u','ndi2mZK2u1rjs3DS','C3vIDgW','Auzntwu','tML0BeO','C29Tzq','mI1tsee','ntyTr0m','quvtlti','nZq2otqYDeDZqw51','uhretNa','y2vbBgW','zgvYAxy','mtCZmtGXnMHqDunHyq','AxrLCMe','uejlrey','zw5JB2q','CMf3','twPbEq','quvtluC','ufHLBg4','yMfrq2q','t2fyBLO','6l295AsX6lsL','C2u2na','Dw5ZDxa','tMPRpq','y3j5Chq','zgvJCNK','s1blvgW','vevttue','ywXN','mJG3odmZmKLZA1bxCG','CKrNvxK','D0Hev3C','DgHLBG','mJmXntyYqMfWEuDO','mZaYmtKWmeftuMD6sG','nZCXndK1v2PSD0Pr','DgvZDa','AgfZt3C','DxrMltG','y2HHCKm','lti1nG','AM9PBG','B2rLqxq','m3Hzz2PPwG','AxnbCNi','EKHyte8','z2v0','sKjyBwW','6Aky5BQt5PwW5O2U5yQG','BKHHvvu','Aw52ywW','Cg9YDgu','vvjJqMm','CMvWBge','B2jQzwm','zgvJB2q','C2v0','zKziwgC','BgvUz3q','t2jnthm','uKfPsuy','Aw1WB3i','u0Hblti','zwXVCgu'];

function b64decode(s) {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';
  let str = '', output = '';
  for (let i = 0, a, b, c = 0; b = s.charAt(c++); ~b && (a = i % 4 ? a * 64 + b : b, i++ % 4) ? str += String.fromCharCode(255 & a >> (-2 * i & 6)) : 0) {
    b = charset.indexOf(b);
  }
  for (let i = 0; i < str.length; i++) {
    output += '%' + ('00' + str.charCodeAt(i).toString(16)).slice(-2);
  }
  return decodeURIComponent(output);
}

function shuffle() {
  let arr = [..._0x5168_arr];
  const target = 0x66fac;
  let maxIter = 200;
  while (maxIter-- > 0) {
    try {
      const idx = (n) => b64decode(arr[n - 0x6b]);
      const sum = -parseInt(idx(0x95))/1
                + parseInt(idx(0xb0))/2 * (-parseInt(idx(0xba))/3)
                + parseInt(idx(0xac))/4
                + -parseInt(idx(0xb2))/5
                + parseInt(idx(0x8d))/6
                + parseInt(idx(0xb1))/7
                + parseInt(idx(0x99))/8;
      if (sum === target) {
        return arr;
      }
    } catch (e) {}
    arr.push(arr.shift());
  }
  return null;
}

const result = shuffle();
if (!result) {
  console.error('Failed to find shuffle');
  process.exit(1);
}

const lookup = (n) => b64decode(result[n - 0x6b]);
const KEY_PARTS = [lookup(0x8a), lookup(0x9e), lookup(0xa6)];
console.log('KEY_PARTS:', JSON.stringify(KEY_PARTS));
const passphrase = Buffer.from(KEY_PARTS.join(''), 'base64').toString('utf8');
console.log('passphrase:', passphrase);
console.log('passphrase length:', passphrase.length);
