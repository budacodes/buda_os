"use client";

import {
  ArrowBigRight,
  Brush,
  Circle,
  Eraser,
  Heart,
  Minus,
  Plus,
  Redo2,
  Save,
  Square,
  Star,
  Trash2,
  Triangle,
  Undo2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "../../system/hooks/ToastContext";

type Tool =
  | "brush"
  | "eraser"
  | "rect"
  | "circle"
  | "triangle"
  | "star"
  | "heart"
  | "arrow";

export default function VanillaPaint() {
  const { addToast } = useToast();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const redoHistoryRef = useRef<ImageData[]>([]);

  const toolRef = useRef<Tool>("brush");

  const [color, setColorState] = useState("#000");
  const [size, setSizeState] = useState(5);

  const colorRef = useRef(color);
  const sizeRef = useRef(size);

  const [fillColor, setFillColorState] =
    useState("#ffffff");
  const fillColorRef = useRef(fillColor);

  const setFillColor = (c: string) => {
    fillColorRef.current = c;
    setFillColorState(c);
  };

  const [selectedTool, setSelectedToolState] =
    useState("brush");

  const setSelectedTool = (t: Tool) => {
    setSelectedToolState(t);
  };

  const drawRect = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    x: number,
    y: number,
  ) => {
    ctx.strokeRect(startX, startY, x - startX, y - startY);
    ctx.fillRect(startX, startY, x - startX, y - startY);
  };

  const drawCircle = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    x: number,
    y: number,
  ) => {
    const radius = Math.sqrt(
      Math.pow(x - startX, 2) + Math.pow(y - startY, 2),
    );
    ctx.beginPath();
    ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawTriangle = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    x: number,
    y: number,
  ) => {
    ctx.beginPath();
    ctx.moveTo(startX + (x - startX) / 2, startY); // Topo central
    ctx.lineTo(startX, y); // Base esquerda
    ctx.lineTo(x, y); // Base direita
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawStar = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    x: number,
    y: number,
  ) => {
    const outerRadius = Math.sqrt(
      Math.pow(x - startX, 2) + Math.pow(y - startY, 2),
    );
    const innerRadius = outerRadius / 2.5;
    const spikes = 5;
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;

    ctx.beginPath();
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(
        startX + Math.cos(rot) * outerRadius,
        startY + Math.sin(rot) * outerRadius,
      );
      rot += step;
      ctx.lineTo(
        startX + Math.cos(rot) * innerRadius,
        startY + Math.sin(rot) * innerRadius,
      );
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawHeart = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    x: number,
    y: number,
  ) => {
    const width = x - startX;
    const height = y - startY;

    ctx.beginPath();
    // Começa no ponto superior central
    ctx.moveTo(startX, startY + height / 4);

    // Curva da Esquerda
    // bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY)
    ctx.bezierCurveTo(
      startX,
      startY,
      startX - width,
      startY,
      startX - width,
      startY + height / 2,
    );
    ctx.bezierCurveTo(
      startX - width,
      startY + (height * 3) / 4,
      startX,
      startY + (height * 4) / 5,
      startX,
      startY + height,
    );

    // Curva da Direita
    ctx.bezierCurveTo(
      startX,
      startY + (height * 4) / 5,
      startX + width,
      startY + (height * 3) / 4,
      startX + width,
      startY + height / 2,
    );
    ctx.bezierCurveTo(
      startX + width,
      startY,
      startX,
      startY,
      startX,
      startY + height / 4,
    );

    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    x: number,
    y: number,
  ) => {
    const angle = Math.atan2(y - startY, x - startX);
    const dist = Math.sqrt(
      Math.pow(x - startX, 2) + Math.pow(y - startY, 2),
    );

    // Configurações da proporção da seta
    const headLen = dist * 0.4; // Tamanho da ponta triangular
    const headWidth = dist * 0.5; // Largura da base da ponta
    const shaftWidth = dist * 0.25; // Grossura do corpo da seta

    ctx.beginPath();

    // Função auxiliar para rotacionar os pontos do polígono
    const move = (
      dLong: number,
      dLat: number,
      method = "lineTo",
    ) => {
      const finalX =
        startX +
        dLong * Math.cos(angle) -
        dLat * Math.sin(angle);
      const finalY =
        startY +
        dLong * Math.sin(angle) +
        dLat * Math.cos(angle);

      if (method === "moveTo") {
        ctx.moveTo(finalX, finalY);
      } else {
        ctx.lineTo(finalX, finalY);
      }
    };

    // Desenhando os 7 vértices da seta em bloco:
    // 1. Início da haste (superior)
    move(0, -shaftWidth / 2, "moveTo");

    // 2. Junção da haste com a ponta (superior)
    move(dist - headLen, -shaftWidth / 2);

    // 3. "Asa" superior da ponta
    move(dist - headLen, -headWidth / 2);

    // 4. A ponta final (vértice do triângulo)
    move(dist, 0);

    // 5. "Asa" inferior da ponta
    move(dist - headLen, headWidth / 2);

    // 6. Junção da haste com a ponta (inferior)
    move(dist - headLen, shaftWidth / 2);

    // 7. Início da haste (inferior)
    move(0, shaftWidth / 2);

    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawShape = (
    ctx: CanvasRenderingContext2D,
    tool: Tool,
    startX: number,
    startY: number,
    x: number,
    y: number,
  ) => {
    ctx.strokeStyle = colorRef.current;
    ctx.fillStyle = fillColorRef.current; // Define a cor de preenchimento
    ctx.lineWidth = sizeRef.current;

    switch (tool) {
      case "rect":
        drawRect(ctx, startX, startY, x, y);
        break;
      case "circle":
        drawCircle(ctx, startX, startY, x, y);
        break;
      case "triangle":
        drawTriangle(ctx, startX, startY, x, y);
        break;
      case "star":
        drawStar(ctx, startX, startY, x, y);
        break;
      case "heart":
        drawHeart(ctx, startX, startY, x, y);
        break;
      case "arrow":
        drawArrow(ctx, startX, startY, x, y);
        break;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    canvas.width = 800;
    canvas.height = 500;

    // fundo branco REAL (importantíssimo)
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let drawing = false;
    let lastX = 0;
    let lastY = 0;

    let startX = 0;
    let startY = 0;
    let snapshot: ImageData | null = null;

    const saveState = () => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      historyRef.current.push(
        ctx.getImageData(0, 0, canvas.width, canvas.height),
      );
      // 🔥 Limpa o redo sempre que um novo traço começa
      redoHistoryRef.current = [];
    };

    const start = (e: MouseEvent) => {
      drawing = true;

      saveState();

      startX = e.offsetX;
      startY = e.offsetY;

      lastX = startX;
      lastY = startY;

      snapshot = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height,
      );
    };

    const draw = (e: MouseEvent) => {
      if (!drawing) return;

      const x = e.offsetX;
      const y = e.offsetY;

      // 🔥 SEMPRE reset antes de decidir
      ctx.globalCompositeOperation = "source-over";

      if (toolRef.current === "brush") {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = colorRef.current;
        ctx.lineWidth = sizeRef.current;

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.stroke();

        lastX = x;
        lastY = y;
        return;
      }

      if (toolRef.current === "eraser") {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = sizeRef.current;

        // 🔥 ADICIONE ISSO AQUI:
        ctx.lineCap = "square";
        ctx.lineJoin = "miter";

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.stroke();

        lastX = x;
        lastY = y;
        return;
      }

      if (
        [
          "rect",
          "circle",
          "triangle",
          "star",
          "heart",
          "arrow",
        ].includes(toolRef.current)
      ) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.putImageData(snapshot!, 0, 0);
        drawShape(
          ctx,
          toolRef.current,
          startX,
          startY,
          x,
          y,
        );
      }
    };

    const stop = (e: MouseEvent) => {
      if (!drawing) return;

      drawing = false;

      const x = e.offsetX;
      const y = e.offsetY;

      if (
        [
          "rect",
          "circle",
          "triangle",
          "star",
          "heart",
          "arrow",
        ].includes(toolRef.current)
      ) {
        ctx.putImageData(snapshot!, 0, 0);
        drawShape(
          ctx,
          toolRef.current,
          startX,
          startY,
          x,
          y,
        );
      }
    };

    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseup", stop);
    canvas.addEventListener("mouseleave", stop);

    return () => {
      canvas.removeEventListener("mousedown", start);
      canvas.removeEventListener("mousemove", draw);
      canvas.removeEventListener("mouseup", stop);
      canvas.removeEventListener("mouseleave", stop);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (selectedTool === "eraser") {
      // Criamos um canvas temporário para gerar a imagem do cursor
      const cursorCanvas = document.createElement("canvas");
      const cursorSize = size;
      cursorCanvas.width = cursorSize + 2;
      cursorCanvas.height = cursorSize + 2;

      const ctx = cursorCanvas.getContext("2d")!;
      ctx.strokeStyle = "#000"; // Borda preta
      ctx.fillStyle = "#fff"; // Miolo branco
      ctx.lineWidth = 1;

      ctx.fillRect(0, 0, cursorSize, cursorSize);
      ctx.strokeRect(0, 0, cursorSize, cursorSize);

      // Converte o canvas para uma URL de imagem
      const cursorUrl = cursorCanvas.toDataURL();

      // Aplica o cursor. O 'cursorSize/2' centraliza o quadrado no clique do mouse
      canvas.style.cursor = `url(${cursorUrl}) ${cursorSize / 2} ${cursorSize / 2}, auto`;
    } else {
      // Cursor padrão para as outras ferramentas
      canvas.style.cursor = "crosshair";
    }
  }, [selectedTool, size]);

  // 🎨 CONTROLES

  const setColor = (c: string) => {
    colorRef.current = c;
    setColorState(c);
  };

  const setSize = (s: number) => {
    sizeRef.current = s;
    setSizeState(s);
  };

  const undo = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    if (historyRef.current.length === 0) return;

    // 1. Salva o estado ATUAL no redo antes de voltar
    redoHistoryRef.current.push(
      ctx.getImageData(0, 0, canvas.width, canvas.height),
    );

    // 2. Pega o estado anterior
    const last = historyRef.current.pop()!;

    ctx.globalCompositeOperation = "source-over";
    ctx.putImageData(last, 0, 0);
  };

  const redo = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    if (redoHistoryRef.current.length === 0) {
      addToast("Não há nada a ser refeito!");
      return;
    }

    // 1. Salva o estado atual no history (para poder dar undo depois)
    historyRef.current.push(
      ctx.getImageData(0, 0, canvas.width, canvas.height),
    );

    // 2. Recupera o estado do topo da pilha de redo
    const next = redoHistoryRef.current.pop()!;

    ctx.globalCompositeOperation = "source-over";
    ctx.putImageData(next, 0, 0);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const saveImage = () => {
    const canvas = canvasRef.current!;
    const link = document.createElement("a");
    link.download = "paint.png";
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className='p-2 space-y-2 gap-4 grid grid-cols-10 w-full'>
      <div className='col-span-1 bg-zinc-700 rounded-xl border border-zinc-600 flex flex-col h-full'>
        <div className='flex flex-col gap-1 items-center p-1'>
          <div className='flex flex-row items-center justify-center w-full'>
            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold transition-opacity'>
                Espessura
              </span>

              <div className='flex items-center bg-zinc-800 rounded-lg border border-zinc-600 overflow-hidden h-10 w-full'>
                {/* Botão de Diminuir */}
                <button
                  onClick={() =>
                    setSize(Math.max(1, size - 1))
                  }
                  className='px-2 flex items-center justify-center w-8 h-full hover:bg-zinc-700 active:bg-purple-600 border-r border-zinc-600 transition-colors'>
                  <Minus size={14} />
                </button>

                {/* Input de Número Customizado */}
                <input
                  className='w-full bg-transparent text-center text-sm font-medium focus:outline-none'
                  type='number'
                  min={1}
                  max={30}
                  value={size}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 1 && val <= 30) setSize(val);
                  }}
                />

                {/* Botão de Aumentar */}
                <button
                  onClick={() =>
                    setSize(Math.min(30, size + 1))
                  }
                  className='px-2 flex items-center justify-center w-8 h-full hover:bg-zinc-700 active:bg-purple-600 border-l border-zinc-600 transition-colors'>
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 🛠 TOOLS */}
        <div className='flex flex-col gap-1 items-center p-1'>
          <div className='flex flex-row items-center justify-center w-full'>
            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Pincel
              </span>

              <button
                onClick={() => {
                  toolRef.current = "brush";
                  setSelectedTool("brush");
                }}
                className={`p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer ${selectedTool === "brush" ? "bg-purple-600" : ""}`}>
                <Brush size={18} />
              </button>
            </div>

            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Borracha
              </span>

              <button
                onClick={() => {
                  toolRef.current = "eraser";
                  setSelectedTool("eraser");
                }}
                className={`p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer ${selectedTool === "eraser" ? "bg-purple-600" : ""}`}>
                <Eraser size={18} />
              </button>
            </div>
          </div>

          <div className='flex flex-row items-center justify-center w-full'>
            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Quadrado
              </span>

              <button
                onClick={() => {
                  toolRef.current = "rect";
                  setSelectedTool("rect");
                }}
                className={`p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer ${selectedTool === "square" ? "bg-purple-600" : ""}`}>
                <Square size={18} />
              </button>
            </div>

            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Círculo
              </span>

              <button
                onClick={() => {
                  toolRef.current = "circle";
                  setSelectedTool("circle");
                }}
                className={`p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer ${selectedTool === "circle" ? "bg-purple-600" : ""}`}>
                <Circle size={18} />
              </button>
            </div>
          </div>

          <div className='flex flex-row items-center justify-center w-full'>
            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Triângulo
              </span>

              <button
                onClick={() => {
                  toolRef.current = "triangle";
                  setSelectedTool("triangle");
                }}
                className={`p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer ${selectedTool === "triangle" ? "bg-purple-600" : ""}`}>
                <Triangle size={18} />
              </button>
            </div>

            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Estrela
              </span>

              <button
                onClick={() => {
                  toolRef.current = "star";
                  setSelectedTool("star");
                }}
                className={`p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer ${selectedTool === "star" ? "bg-purple-600" : ""}`}>
                <Star size={18} />
              </button>
            </div>
          </div>

          <div className='flex flex-row items-center justify-center w-full'>
            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Coração
              </span>

              <button
                onClick={() => {
                  toolRef.current = "heart";
                  setSelectedTool("heart");
                }}
                className={`p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer ${selectedTool === "heart" ? "bg-purple-600" : ""}`}>
                <Heart size={18} />
              </button>
            </div>

            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Seta
              </span>

              <button
                onClick={() => {
                  toolRef.current = "arrow";
                  setSelectedTool("arrow");
                }}
                className={`p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer ${selectedTool === "arrow" ? "bg-purple-600" : ""}`}>
                <ArrowBigRight size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className='flex flex-col gap-1 items-center p-1'>
          <div className='flex flex-row items-center justify-center w-full'>
            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Traço
              </span>

              <div className='relative flex flex-col gap-2 items-center'>
                <input
                  type='color'
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className='absolute inset-0 opacity-0 cursor-pointer'
                />
                <button
                  className='w-9 h-9 rounded border shadow-inner'
                  style={{
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>

            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Fundo
              </span>

              <div className='relative flex flex-col gap-2 items-center'>
                <input
                  type='color'
                  value={fillColor}
                  onChange={(e) =>
                    setFillColor(e.target.value)
                  }
                  className='absolute inset-0 opacity-0 cursor-pointer'
                />
                <button
                  className='w-9 h-9 rounded border shadow-inner'
                  style={{
                    backgroundColor: fillColor,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ⚡ ACTIONS */}
        <div className='flex flex-col gap-1 items-center p-1'>
          <div className='flex flex-row items-center justify-center w-full'>
            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Desfazer
              </span>

              <button
                onClick={undo}
                className='p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer'>
                <Undo2 size={18} />
              </button>
            </div>

            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Refazer
              </span>

              <button
                onClick={redo}
                className='p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer'>
                <Redo2 size={18} />
              </button>
            </div>
          </div>

          <div className='flex flex-row items-center justify-center w-full'>
            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Limpar
              </span>

              <button
                onClick={clearCanvas}
                className='p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer'>
                <Trash2 size={18} />
              </button>
            </div>

            <div className='group flex flex-col gap-1 items-center justify-between border-zinc-600 w-full'>
              <span className='opacity-0 group-hover:opacity-100 text-[9px] text-zinc-400 uppercase font-bold'>
                Salvar
              </span>

              <button
                onClick={saveImage}
                className='p-2 rounded-lg shadow text-sm border border-zinc-600 w-10 h-10 hover:bg-purple-600 flex items-center justify-center cursor-pointer'>
                <Save size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className='border border-gray-400 rounded-xl col-span-9'
      />
    </div>
  );
}
