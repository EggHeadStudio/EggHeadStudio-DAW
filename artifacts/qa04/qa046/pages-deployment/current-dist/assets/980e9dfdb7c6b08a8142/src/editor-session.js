/** Session UI/history belongs to the current project, never the sample library. */
export class EditorSession {
  constructor(){this.maps=new Set()}
  map(){const map=new Map();this.maps.add(map);return map}
  clear(){for(const map of this.maps)map.clear()}
  retain(project){
    const ids=new Set();
    for(const track of project.tracks||[]){
      ids.add(track.id);
      if(track.pattern?.id)ids.add(track.pattern.id);
      for(const pattern of track.patterns||[])ids.add(pattern.id);
    }
    for(const map of this.maps)for(const id of map.keys())if(!ids.has(id))map.delete(id);
  }
}
export const editorSession=new EditorSession();
