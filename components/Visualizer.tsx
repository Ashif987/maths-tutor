import React, { useEffect, useRef, useState, useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area, ReferenceLine, ScatterChart, Scatter } from 'recharts';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

interface VisualizerProps {
  type: 'plot2d' | 'plot3d' | 'volume' | 'sequence' | 'surface' | 'taylor';
  topicId: string;
}

// ----------------------------------------------------------------------
// Math Engine for Multivariable Calculus
// ----------------------------------------------------------------------
const h = 0.05; // Step size for derivatives

const getFunc = (name: string) => {
  switch (name) {
    case 'paraboloid': return (x: number, y: number) => 0.15 * (x * x + y * y);
    case 'saddle': return (x: number, y: number) => 0.15 * (x * x - y * y);
    case 'peaks': return (x: number, y: number) => Math.sin(x) + Math.cos(y);
    case 'ripple': return (x: number, y: number) => Math.sin(Math.sqrt(x*x + y*y) * 2) * 0.5;
    default: return (x: number, y: number) => Math.sin(x) * Math.cos(y);
  }
};

const gradient = (f: (x:number, y:number)=>number, x: number, y: number) => ({
  fx: (f(x + h, y) - f(x - h, y)) / (2 * h),
  fy: (f(x, y + h) - f(x, y - h)) / (2 * h),
});

const hessian = (f: (x:number, y:number)=>number, x: number, y: number) => {
  const fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h * h);
  const fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h * h);
  const fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h);
  return { fxx, fyy, fxy };
};

const classifyPoint = (f: (x:number, y:number)=>number, x: number, y: number) => {
  const { fx, fy } = gradient(f, x, y);
  if (Math.abs(fx) > 0.1 || Math.abs(fy) > 0.1) return null; // Not a critical point (relaxed threshold)

  const { fxx, fyy, fxy } = hessian(f, x, y);
  const D = fxx * fyy - fxy * fxy;

  if (D > 0 && fxx > 0) return "min";
  if (D > 0 && fxx < 0) return "max";
  if (D < 0) return "saddle";
  return null;
};


// ----------------------------------------------------------------------
// 3D Visualization Component using raw Three.js for maximum control
// ----------------------------------------------------------------------
const ThreeScene: React.FC<{ type: string; topicId: string }> = ({ type, topicId }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isRotating, setIsRotating] = useState(true);
  const [surfaceType, setSurfaceType] = useState('default');

  useEffect(() => {
    if (!mountRef.current) return;

    // Setup Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc); // Slate-50

    // Setup Camera
    const camera = new THREE.PerspectiveCamera(50, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 100);
    camera.position.set(4, 5, 5);

    // Setup Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    mountRef.current.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    // Helpers
    const axesHelper = new THREE.AxesHelper(3);
    scene.add(axesHelper);
    const gridHelper = new THREE.GridHelper(10, 10, 0xcbd5e1, 0xe2e8f0);
    scene.add(gridHelper);

    // Content Generation based on type
    const group = new THREE.Group();
    scene.add(group);

    if (type === 'volume') {
        // Volume of Revolution (e.g., y = sqrt(x) rotated)
        const points = [];
        for (let i = 0; i <= 20; i++) {
            const x = i / 10; // 0 to 2
            const y = Math.sqrt(x) + 0.1; // Offset slightly
            points.push(new THREE.Vector2(y, x * 2 - 2)); // Rotate around Y technically here for visuals
        }
        const geometry = new THREE.LatheGeometry(points, 32);
        const material = new THREE.MeshPhongMaterial({ 
            color: 0x3b82f6, 
            side: THREE.DoubleSide, 
            transparent: true, 
            opacity: 0.8,
            flatShading: false
        });
        const mesh = new THREE.Mesh(geometry, material);
        group.add(mesh);
        
        // Add wireframe
        const wireframe = new THREE.LineSegments(
            new THREE.WireframeGeometry(geometry),
            new THREE.LineBasicMaterial({ color: 0x1d4ed8, transparent: true, opacity: 0.3 })
        );
        group.add(wireframe);
    } 
    else if (type === 'surface') {
        // Dynamic Surface based on state
        const fn = getFunc(surfaceType);
        
        const size = 6;
        const res = 40;
        const geometry = new THREE.PlaneGeometry(size, size, res, res);
        
        const count = geometry.attributes.position.count;
        for (let i = 0; i < count; i++) {
            const x = geometry.attributes.position.getX(i);
            const y = geometry.attributes.position.getY(i);
            const z = fn(x, y);
            geometry.attributes.position.setZ(i, z);
        }
        geometry.computeVertexNormals();
        
        const material = new THREE.MeshPhongMaterial({ 
            color: 0x6366f1, 
            side: THREE.DoubleSide,
            shininess: 80,
            transparent: true,
            opacity: 0.9
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.x = -Math.PI / 2; // Flat on grid
        group.add(mesh);

        // Add critical points
        for (let x = -3; x <= 3; x += 0.5) {
            for (let y = -3; y <= 3; y += 0.5) {
                const type = classifyPoint(fn, x, y);
                if (type) {
                    const color = type === "max" ? 0x22c55e : type === "min" ? 0xef4444 : 0x3b82f6;
                    const sphere = new THREE.Mesh(
                        new THREE.SphereGeometry(0.12, 16, 16),
                        new THREE.MeshStandardMaterial({ color })
                    );
                    // Adjust z position slightly to sit on surface
                    sphere.position.set(x, fn(x,y), y); 
                    // Rotate sphere coords to match plane rotation if needed, 
                    // but we just added plane to group with rotation. 
                    // However, we are adding spheres to group, and group has no rotation.
                    // Wait, mesh has rotation. We must transform coordinates or add spheres to a parent that isn't rotated?
                    // The PlaneGeometry is defined in XY plane. Rotation X -90 makes it XZ.
                    // So in world coords: X=x, Y=z(height), Z=y.
                    // Let's adjust sphere pos:
                    sphere.position.set(x, fn(x,y), -y); // Correct for plane rotation logic if we were using raw coords, 
                                                         // but since we rotate the mesh, let's look at the geometry again.
                                                         // Geometry X -> X, Y -> Y (which becomes Z in world due to rotation), Z -> Height (which becomes Y in world).
                                                         // Actually: geometry X is X, geometry Y is Y. 
                                                         // setZ sets the displacement.
                                                         // Mesh is rotated -PI/2 around X. 
                                                         // So local (x,y,z) -> world (x, z, -y).
                                                         // We want sphere at world (x, fn(x,y), -y) roughly.
                    
                    // Easier approach: Add spheres TO the mesh so they inherit transform
                    sphere.position.set(x, y, fn(x,y)); // Local coordinates of the plane geometry
                    sphere.rotation.x = Math.PI / 2; // Counter act parent rotation if we wanted, but spheres are symmetric
                    mesh.add(sphere);
                }
            }
        }
    }

    // Animation Loop
    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      if (isRotating && type === 'volume') {
        group.rotation.y += 0.005;
      }
      renderer.render(scene, camera);
    };
    animate();

    // Resize Handler
    const handleResize = () => {
        if (!mountRef.current) return;
        camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      // Clean up Three.js resources
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) {
                    obj.material.forEach((m: THREE.Material) => m.dispose());
                } else {
                    obj.material.dispose();
                }
            }
        }
      });
    };
  }, [type, topicId, surfaceType]); // Re-render when surfaceType changes

  return (
    <div className="relative w-full h-full min-h-[400px] bg-slate-50 rounded-xl overflow-hidden shadow-inner border border-slate-200">
      <div ref={mountRef} className="w-full h-full absolute inset-0" />
      
      {/* 3D Controls Overlay */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-2 rounded-lg text-xs font-mono shadow-sm flex flex-col gap-2">
        <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            Use Mouse to Rotate/Zoom
        </div>
        {type === 'surface' && (
           <div className="flex gap-2 text-[10px] mt-1">
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span>Min</div>
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span>Max</div>
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span>Saddle</div>
           </div>
        )}
      </div>

      {/* Surface Type Selector */}
      {type === 'surface' && (
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur p-2 rounded-lg shadow-sm border border-slate-200">
            <div className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Surface Function</div>
            <div className="flex flex-col gap-1">
                {[
                    { id: 'default', label: 'Sin(x)Cos(y)' },
                    { id: 'paraboloid', label: 'Paraboloid (Min)' },
                    { id: 'saddle', label: 'Hyperbolic (Saddle)' },
                    { id: 'peaks', label: 'Peaks (Mix)' }
                ].map(opt => (
                    <button
                        key={opt.id}
                        onClick={() => setSurfaceType(opt.id)}
                        className={`text-xs px-3 py-1.5 rounded-md text-left transition-colors ${
                            surfaceType === opt.id 
                            ? 'bg-indigo-600 text-white font-medium' 
                            : 'hover:bg-indigo-50 text-slate-600'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------------------------
// 2D Visualization Component using Recharts
// ----------------------------------------------------------------------
const TwoDPlot: React.FC<{ type: string; topicId: string }> = ({ type, topicId }) => {
  const [sliderVal, setSliderVal] = useState(1);

  const data = useMemo(() => {
    const points = [];
    
    if (type === 'taylor') {
        // Taylor Series Demo: sin(x) vs approximation
        for (let x = -6; x <= 6; x += 0.2) {
            const actual = Math.sin(x);
            // Maclaurin approximation
            let approx = 0;
            // Terms: x, -x^3/3!, x^5/5!, -x^7/7!
            if (sliderVal >= 1) approx += x;
            if (sliderVal >= 2) approx -= Math.pow(x, 3) / 6;
            if (sliderVal >= 3) approx += Math.pow(x, 5) / 120;
            if (sliderVal >= 4) approx -= Math.pow(x, 7) / 5040;
            
            // Clamp for visuals
            if (approx > 4) approx = 4;
            if (approx < -4) approx = -4;

            points.push({ x: Number(x.toFixed(1)), actual, approx });
        }
    } else if (type === 'sequence') {
        // Convergence 1/n
        for (let n = 1; n <= 20; n++) {
            points.push({ x: n, value: 1/n + (Math.sin(n*10)*0.1)/n }); // Add noise
        }
    } else {
        // Default curve (e.g., Improper Integral or Gamma)
        for (let x = 0.1; x <= 6; x += 0.1) {
            let y = 0;
            if (topicId.includes('t1-1')) y = 1/Math.pow(x, sliderVal); // 1/x^p
            else if (topicId.includes('t1-2')) y = Math.pow(x, sliderVal - 1) * Math.exp(-x); // Gamma kernel
            else y = Math.sin(x) * x;
            
            if (y > 10) y = 10; // Clamp
            points.push({ x: Number(x.toFixed(1)), y });
        }
    }
    return points;
  }, [type, topicId, sliderVal]);

  const isTaylor = type === 'taylor';
  const isSequence = type === 'sequence';

  return (
    <div className="w-full bg-white rounded-xl p-4 shadow-sm border border-slate-200">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
            {isTaylor ? 'Approximation Terms' : isSequence ? 'N-Value' : 'Parameter Adjustment'}
        </h3>
        {!isSequence && (
            <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">{sliderVal}</span>
                <input 
                    type="range" 
                    min="1" 
                    max={isTaylor ? "4" : "5"} 
                    step={isTaylor ? "1" : "0.1"}
                    value={sliderVal} 
                    onChange={(e) => setSliderVal(parseFloat(e.target.value))}
                    className="w-24 accent-indigo-600"
                />
            </div>
        )}
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
            {isSequence ? (
                <ScatterChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="x" name="n" />
                    <YAxis dataKey="value" name="a_n" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="Sequence" data={data} fill="#8884d8" />
                    <ReferenceLine y={0} stroke="red" strokeDasharray="3 3" label="Limit" />
                </ScatterChart>
            ) : isTaylor ? (
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                    <XAxis dataKey="x" allowDecimals={true} />
                    <YAxis domain={[-2, 2]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="actual" stroke="#cbd5e1" strokeWidth={3} dot={false} name="Actual (sin x)" />
                    <Line type="monotone" dataKey="approx" stroke="#4f46e5" strokeWidth={2} dot={false} name="Approximation" />
                </LineChart>
            ) : (
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="x" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="y" stroke="#8884d8" fillOpacity={1} fill="url(#colorY)" />
                </AreaChart>
            )}
        </ResponsiveContainer>
      </div>
      <div className="mt-2 text-xs text-center text-slate-400">
        {isTaylor ? 'Blue line approximates Grey line better with more terms.' : 
         isSequence ? 'Observing behavior as n → ∞' : 'Interact with slider to see parameter changes.'}
      </div>
    </div>
  );
};

export const Visualizer: React.FC<VisualizerProps> = (props) => {
  if (props.type === 'volume' || props.type === 'surface' || props.type === 'plot3d') {
    return <ThreeScene {...props} />;
  }
  return <TwoDPlot {...props} />;
};