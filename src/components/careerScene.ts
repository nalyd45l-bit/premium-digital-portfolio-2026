import * as THREE from 'three';

type CareerScene = {setProgress:(value:number)=>void; dispose:()=>void};

/** A lightweight glass staircase whose camera and highlights follow page progress. */
export function startCareerScene(container:HTMLElement):CareerScene{
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.35));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(39,1,.1,80);
  const staircase=new THREE.Group();
  scene.add(staircase);
  const steps:THREE.Mesh[]=[];
  const outlines:THREE.LineSegments[]=[];
  const stepGeometry=new THREE.BoxGeometry(3.35,.17,1.1);
  const edgeGeometry=new THREE.EdgesGeometry(stepGeometry);
  for(let index=0;index<7;index++){
    const material=new THREE.MeshBasicMaterial({
      color:0x779fad,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide,
    });
    const step=new THREE.Mesh(stepGeometry,material);
    step.position.set(index*.12,-2.36+index*.66,-index*.63);
    staircase.add(step);
    steps.push(step);
    const edgeMaterial=new THREE.LineBasicMaterial({color:0xe9f9ff,transparent:true,opacity:.75,depthWrite:false});
    const outline=new THREE.LineSegments(edgeGeometry,edgeMaterial);
    outline.position.copy(step.position);
    staircase.add(outline);
    outlines.push(outline);
  }
  const arcGeometry=new THREE.TorusGeometry(3.45,.014,5,92,Math.PI*.82);
  const arcMaterial=new THREE.MeshBasicMaterial({color:0xe9f9ff,transparent:true,opacity:.32,depthWrite:false});
  const arc=new THREE.Mesh(arcGeometry,arcMaterial);
  arc.position.set(-.15,.2,-4);
  arc.rotation.set(.16,.18,-.16);
  staircase.add(arc);
  scene.add(new THREE.AmbientLight(0xffffff,1.6));
  const keyLight=new THREE.DirectionalLight(0xffffff,2.2);
  keyLight.position.set(-3,6,8);
  scene.add(keyLight);

  let mobile=false;
  const resize=()=>{
    const {clientWidth:width,clientHeight:height}=container;
    if(!width||!height)return;
    mobile=width<650;
    camera.aspect=width/height;
    camera.position.set(mobile?0:1.55,1.25,mobile?17:13.8);
    camera.lookAt(mobile?0:-.4,0,-1.7);
    staircase.position.x=mobile?-.2:-2;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
  };
  const observer=new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let target=0;
  let current=0;
  let frame=0;
  let previous=0;
  const render=(time:number)=>{
    frame=requestAnimationFrame(render);
    if(time-previous<32)return;
    previous=time;
    current+=(target-current)*.09;
    // The stairs pass below the viewer while the next chapter rises into view.
    staircase.position.y=(mobile?.85:0)-current*.9;
    staircase.rotation.y=-.12+current*.2;
    arc.rotation.z=-.16+current*.25;
    steps.forEach((step,index)=>{
      const distance=Math.abs(index-current*6);
      (step.material as THREE.MeshBasicMaterial).opacity=.28+Math.max(0,1-distance)*.24;
      (outlines[index].material as THREE.LineBasicMaterial).opacity=.62+Math.max(0,1-distance)*.36;
    });
    renderer.render(scene,camera);
  };
  frame=requestAnimationFrame(render);
  return {
    setProgress(value){target=Math.max(0,Math.min(1,value))},
    dispose(){
      cancelAnimationFrame(frame);
      observer.disconnect();
      steps.forEach(step=>(step.material as THREE.Material).dispose());
      outlines.forEach(outline=>(outline.material as THREE.Material).dispose());
      stepGeometry.dispose();edgeGeometry.dispose();arcGeometry.dispose();arcMaterial.dispose();
      renderer.dispose();renderer.domElement.remove();
    },
  };
}
