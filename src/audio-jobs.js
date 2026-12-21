// Bounded preparation jobs share PWA ownership; these never own the transport.
export const audioPreparationJobs=new Set();
export async function ownedAudioJob(label,work){const job={label};audioPreparationJobs.add(job);try{return await work()}finally{audioPreparationJobs.delete(job)}}
