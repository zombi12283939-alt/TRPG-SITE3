import React, { useState, useRef, useEffect } from "https://cdn.skypack.dev/react";
import ReactDOM from "https://cdn.skypack.dev/react-dom";

function App() {
  const pages = ["キャラ画像","背景画像","シナリオ"];
  const [page, setPage] = useState("キャラ画像");
  const [data, setData] = useState({ キャラ画像: [], 背景画像: [], シナリオ: [] });
  const [filter, setFilter] = useState("すべて");
  const fileRef = useRef(null);
  const [newTitle,setNewTitle]=useState("");
  const [newContent,setNewContent]=useState("");

  useEffect(()=>{ 
    const saved = localStorage.getItem("trpgData");
    if(saved) setData(JSON.parse(saved));
  },[]);

  useEffect(()=>{
    localStorage.setItem("trpgData",JSON.stringify(data));
  },[data]);

  const handleFiles = (files)=>{
    const newImages=Array.from(files).map(file=>({id:Date.now()+Math.random(),url:URL.createObjectURL(file),tags:[]})); 
    setData(prev=>({...prev,[page]:[...prev[page],...newImages]}));
  };

  const handleDrop = e=>{
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const addTag=(id,tag)=>{
    if(!tag) return;
    setData(prev=>({...prev,[page]:prev[page].map(img=>img.id===id&&!img.tags.includes(tag)?{...img,tags:[...img.tags,tag]}:img)}));
  };

  const deleteItem=id=>{
    setData(prev=>({...prev,[page]:prev[page].filter(img=>img.id!==id)}));
  };

  const addScenario=()=>{
    if(!newTitle||!newContent) return;
    setData(prev=>({...prev,シナリオ:[...prev.シナリオ,{id:Date.now(),title:newTitle,content:newContent}]}));
    setNewTitle(""); setNewContent("");
  };

  const currentData = page==="シナリオ"?data.シナリオ:data[page];
  const uniqueTags = ["すべて",...Array.from(new Set(page!=="シナリオ"?data[page].flatMap(img=>img.tags):[]))];
  const filteredData = page==="シナリオ"?currentData:filter==="すべて"?currentData:currentData.filter(img=>img.tags.includes(filter));

  return (
    <div>
      <h1>かぼちゃ料理中 🜏</h1>
      <div style={{textAlign:"center"}}>
        {pages.map(p=><button key={p} onClick={()=>{setPage(p); setFilter("すべて")}}>{p}</button>)}
      </div>

      {page!=="シナリオ" && <div style={{textAlign:"center"}}>
        {uniqueTags.map(tag=><button key={tag} onClick={()=>setFilter(tag)}>{tag}</button>)}
      </div>}

      {page!=="シナリオ" && <div className="drop-zone" onDrop={handleDrop} onDragOver={e=>e.preventDefault()} onClick={()=>fileRef.current.click()}>
        <input type="file" multiple accept="image/*" ref={fileRef} style={{display:"none"}} onChange={e=>handleFiles(e.target.files)}/>
        📂 {page} を追加するにはドラッグ＆ドロップ、またはクリック
      </div>}

      <div className="gallery">
        {page==="シナリオ" ? <>
          <div style={{width:"100%",marginBottom:"1rem"}}>
            <input placeholder="タイトル" value={newTitle} onChange={e=>setNewTitle(e.target.value)}/>
            <textarea placeholder="Markdownで内容" value={newContent} onChange={e=>setNewContent(e.target.value)} style={{width:"100%",height:"100px"}}/>
            <button onClick={addScenario}>追加</button>
          </div>
          {filteredData.map(s=><div key={s.id} className="card">
            <h2>{s.title}</h2>
            <div className="scenario-content" dangerouslySetInnerHTML={{__html:marked(s.content)}}/>
          </div>)}
        </> : filteredData.map(img=><div key={img.id} className="card thumb-wrapper">
          <img src={img.url} className="thumb"/>
          <button className="delete-btn" onClick={()=>deleteItem(img.id)}>✕</button>
          <div>{img.tags.map((t,i)=><span key={i} className="tag">{t}</span>)}</div>
          <input placeholder="タグ追加（Enterで確定）" onKeyDown={e=>{if(e.key==="Enter"){addTag(img.id,e.target.value.trim());e.target.value=""}}}/>
        </div>)}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).
