import { useMemo, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { ShoppingCart, RefreshCw, Undo, Trash2, Download, CreditCard } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import html2canvas from "html2canvas";

// ---- 3D 子组件：珠子 ----
function Bead({ position = [0, 0, 0], color = "#cccccc", size = 0.32 }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <sphereGeometry args={[size, 32, 32]} />
      <meshPhysicalMaterial
        color={color}
        roughness={0.25}
        metalness={0.1}
        transmission={0.05}
        thickness={0.4}
        clearcoat={0.7}
        clearcoatRoughness={0.15}
      />
    </mesh>
  );
}

// ---- 3D 子组件：整圈手串（按圆环排布） ----
function Bracelet3D({ beads = [], beadSize = 0.32 }) {
  const radius = 2.1;
  const positions = useMemo(() => {
    const angleStep = (Math.PI * 2) / Math.max(beads.length, 1);
    return beads.map((_, i) => {
      const a = i * angleStep;
      return [Math.cos(a) * radius, Math.sin(a) * radius, 0];
    });
  }, [beads.length]);

  return (
    <group rotation={[-Math.PI / 6, 0, 0]}>
      {beads.map((b, i) => (
        <Bead key={i} position={positions[i]} color={b.color} size={beadSize} />
      ))}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.9, 0.5, 0.5]} />
        <meshPhysicalMaterial color={"#6fb3ff"} roughness={0.15} metalness={0.2} transmission={0.25} thickness={0.5} />
      </mesh>
    </group>
  );
}

export default function DIYCrystalBracelet() {
  const [selectedCrystals, setSelectedCrystals] = useState<string[]>([]);
  const [price, setPrice] = useState(0);
  const [beadSize, setBeadSize] = useState<number>(0.32);
  const previewRef = useRef<HTMLDivElement>(null);

  const crystals = [
    { name: "白水晶", price: 20, color: "#e8f3ff" },
    { name: "紫水晶", price: 35, color: "#8b6bd6" },
    { name: "粉晶", price: 30, color: "#f3b2c1" },
    { name: "虎眼石", price: 40, color: "#caa15a" },
    { name: "黑曜石", price: 25, color: "#1f1f1f" },
    { name: "绿幽灵", price: 42, color: "#3b8b6e" },
  ];

  const palette = Object.fromEntries(crystals.map(c => [c.name, c.color]));

  const handleSelect = (crystal: { name: string; price: number }) => {
    setSelectedCrystals(prev => [...prev, crystal.name]);
    setPrice(p => p + crystal.price);
  };

  const handleUndo = () => {
    setSelectedCrystals(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setSelectedCrystals([]);
    setPrice(0);
  };

  const handleRandom = () => {
    const pick = (arr: typeof crystals) => arr[Math.floor(Math.random() * arr.length)];
    const count = 3 + Math.floor(Math.random() * 3);
    const chosen: string[] = [];
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const c = pick(crystals);
      chosen.push(c.name);
      sum += c.price;
    }
    setSelectedCrystals(chosen);
    setPrice(sum);
  };

  const handleDownload = async () => {
    if (!previewRef.current) return;
    const canvas = await html2canvas(previewRef.current);
    const link = document.createElement("a");
    link.download = "bracelet_preview.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // 模拟 Stripe Payment Link
  const handleCheckout = () => {
    // 这里换成你在 Stripe 后台生成的付款链接
    const stripePaymentUrl = "https://buy.stripe.com/test_1234567890";
    window.location.href = stripePaymentUrl;
  };

  const beadList = useMemo(() => {
    const base = selectedCrystals.map(n => ({ name: n, color: palette[n] || "#cccccc" }));
    const target = 18;
    if (base.length === 0) return new Array(target).fill(0).map(() => ({ name: "白水晶", color: palette["白水晶"] }));
    const out = [...base];
    let idx = 0;
    while (out.length < target) {
      out.push(base[idx % base.length]);
      idx++;
    }
    return out;
  }, [selectedCrystals, palette]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 p-6">
      <header className="flex justify-between items-center border-b pb-4 mb-6">
        <h1 className="text-2xl font-bold">水晶手串DIY工坊</h1>
        <nav className="space-x-6">
          <a href="#" className="hover:underline">首页</a>
          <a href="#" className="hover:underline">DIY手串</a>
          <a href="#" className="hover:underline">灵性推荐</a>
          <a href="#" className="hover:underline">我的订单</a>
        </nav>
      </header>

      <div className="grid grid-cols-4 gap-6">
        {/* 左边：水晶选择区 */}
        <Card className="col-span-1">
          <CardContent>
            <h2 className="text-lg font-semibold mb-2">选择水晶</h2>
            <div className="flex gap-2 mb-4 flex-wrap">
              <Button size="sm" variant="secondary" onClick={handleRandom}><RefreshCw className="mr-1 h-4 w-4"/>随机搭配</Button>
              <Button size="sm" variant="ghost" onClick={handleUndo}><Undo className="mr-1 h-4 w-4"/>撤销</Button>
              <Button size="sm" variant="ghost" onClick={handleClear}><Trash2 className="mr-1 h-4 w-4"/>清空</Button>
            </div>
            <ul className="space-y-2">
              {crystals.map((c, i) => (
                <li key={i} className="flex justify-between items-center">
                  <div>
                    <span className="inline-block w-3 h-3 rounded-full mr-2 align-middle" style={{ background: c.color }} />
                    <span>{c.name}</span>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleSelect(c)}>+ {c.price}元</Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* 中间：3D 效果图展示区 */}
        <Card className="col-span-2">
          <CardContent className="flex flex-col items-center justify-center h-[500px]">
            <h2 className="text-lg font-semibold mb-3">3D 预览效果图</h2>
            <div ref={previewRef} className="w-full h-[360px] rounded-2xl shadow-inner overflow-hidden bg-white">
              <Canvas shadows camera={{ position: [0, 4, 6], fov: 45 }}>
                <ambientLight intensity={0.6} />
                <directionalLight castShadow position={[5, 8, 5]} intensity={1.1} />
                <spotLight position={[-5, 6, -4]} angle={0.4} intensity={0.6} penumbra={0.5} />
                <Bracelet3D beads={beadList} beadSize={beadSize} />
                <OrbitControls enablePan={false} maxDistance={12} minDistance={4} />
              </Canvas>
            </div>
            <div className="w-full mt-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span>珠子尺寸</span>
                <span>{(beadSize * 10).toFixed(1)} mm（示意）</span>
              </div>
              <Slider value={[beadSize]} min={0.24} max={0.42} step={0.02} onValueChange={(v) => setBeadSize(v[0] as number)} />
            </div>
            <Button onClick={handleDownload} variant="outline" size="sm" className="mt-3"><Download className="mr-1 h-4 w-4"/>导出效果图</Button>
          </CardContent>
        </Card>

        {/* 右边：已选择区 */}
        <Card className="col-span-1">
          <CardContent>
            <h2 className="text-lg font-semibold mb-4">我的搭配</h2>
            <ul className="space-y-1 text-sm min-h-[120px]">
              {selectedCrystals.length === 0 ? (
                <li className="text-gray-400">尚未选择水晶（将默认展示白水晶示意）</li>
              ) : (
                selectedCrystals.map((sc, i) => (
                  <li key={i} className="flex items-center"><span className="inline-block w-3 h-3 rounded-full mr-2" style={{ background: palette[sc] }} />{sc}</li>
                ))
              )}
            </ul>
            <div className="mt-4 font-bold">总价：{price} 元</div>
            <Button className="w-full mt-4" onClick={handleCheckout}><CreditCard className="mr-2 h-4 w-4" /> 去支付</Button>
          </CardContent>
        </Card>
      </div>

      {/* 个性化推荐区 */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold mb-4">灵性推荐</h2>
        <Tabs defaultValue="birthday" className="w-full">
          <TabsList>
            <TabsTrigger value="birthday">生日推荐</TabsTrigger>
            <TabsTrigger value="intention">意图推荐</TabsTrigger>
          </TabsList>
          <TabsContent value="birthday">
            <p>根据生日和星座，推荐适合的水晶组合。</p>
          </TabsContent>
          <TabsContent value="intention">
            <p>根据你的意图（财富/爱情/健康），推荐水晶搭配。</p>
          </TabsContent>
        </Tabs>
      </section>

      <footer className="mt-12 pt-6 border-t flex justify-between text-sm text-gray-500">
        <p>支付方式 | 联系客服 | 分享设计</p>
        <p>© 2025 水晶手串DIY工坊</p>
      </footer>
    </div>
  );
}
