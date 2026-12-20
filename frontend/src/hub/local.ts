export function previewEnabled(host:string|null){
 return process.env.NODE_ENV==="development" && process.env.EDUHUB_LOCAL_PREVIEW==="yes" &&
 (host==="127.0.0.1:3100" || host==="localhost:3100");
}
