export type ArtworkStatus = 'loading' | 'ready' | 'error';
export default function ArtworkLoading({status}:{status:ArtworkStatus}) {
 if(status==='ready')return null;
 return <div className="loading" role="status" aria-label={status==='error'?'Artwork failed to load':'Loading artwork'} style={{position:'absolute',inset:0,zIndex:12,height:'100%'}}>
 {status==='error'?<div style={{textAlign:'center'}}><p>이미지를 불러오지 못했습니다.</p><button onClick={()=>location.reload()}>다시 불러오기</button></div>:<div className="loading-track"><i/></div>}
 </div>;
}
