
import type { PluginListenerHandle } from '@capacitor/core';
import { Motion } from '@capacitor/motion';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonIcon
} from '@ionic/react';
import { phonePortraitOutline } from 'ionicons/icons';
import { useEffect, useRef, useState, type JSX } from 'react';
import './Home.css';

const Home = (): JSX.Element => {
  const [ativo, setAtivo] = useState(false);
  const [movimentos, setMovimentos] = useState(0);
  const [detectado, setDetectado] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [eixos, setEixos] = useState({ x: 0, y: 0, z: 0 });

  const listener = useRef<PluginListenerHandle | null>(null);
  const ultimoMovimento = useRef(0);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const iniciar = async () => {
    try {
      setMensagem('');

      if (typeof DeviceMotionEvent === 'undefined') {
        setMensagem('Sensor de movimento indisponível.');
        return;
      }

      const sensor = DeviceMotionEvent as typeof DeviceMotionEvent & {
        requestPermission?: () => Promise<string>;
      };

      if (typeof sensor.requestPermission === 'function') {
        const permissao = await sensor.requestPermission();

        if (permissao !== 'granted') {
          setMensagem('Permissão negada.');
          return;
        }
      }

      listener.current = await Motion.addListener('accel', (event) => {
        const x = event.acceleration?.x ?? 0;
        const y = event.acceleration?.y ?? 0;
        const z = event.acceleration?.z ?? 0;

        setEixos({ x, y, z });

        const intensidade = Math.sqrt(x * x + y * y + z * z);
        const agora = Date.now();

        if (
          intensidade > 15 &&
          agora - ultimoMovimento.current > 1000
        ) {
          ultimoMovimento.current = agora;

          setMovimentos(valor => valor + 1);
          setDetectado(true);

          if (temporizador.current) {
            clearTimeout(temporizador.current);
          }

          temporizador.current = setTimeout(() => {
            setDetectado(false);
          }, 1000);
        }
      });

      setAtivo(true);
    } catch {
      setMensagem('Não foi possível acessar o sensor de movimento.');
    }
  };

  const parar = async () => {
    await listener.current?.remove();
    listener.current = null;

    if (temporizador.current) {
      clearTimeout(temporizador.current);
    }

    setAtivo(false);
    setDetectado(false);
    setEixos({ x: 0, y: 0, z: 0 });
  };

  useEffect(() => {
    return () => {
      void listener.current?.remove();

      if (temporizador.current) {
        clearTimeout(temporizador.current);
      }
    };
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="dark">
          <IonTitle>Trabalhando com Hardwares</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <main className="container">
          <span className="etiqueta">
            CAPACITOR MOTION
          </span>

          <h1>Detector de Movimento</h1>

          <p>
            Ative o sensor e agite o celular para detectar movimentos.
          </p>

          <div className={`painel ${detectado ? 'detectado' : ''}`}>
            <IonIcon icon={phonePortraitOutline} />

            <h2>
              {detectado
                ? 'Movimento detectado!'
                : ativo
                  ? 'Aguardando movimento...'
                  : 'Sensor desativado'}
            </h2>

            <span className="contador">
              {movimentos}
            </span>

            <p>Movimentos detectados</p>
          </div>

          <div className="eixos">
            <div>
              <span>Eixo X</span>
              <strong>{eixos.x.toFixed(2)}</strong>
            </div>

            <div>
              <span>Eixo Y</span>
              <strong>{eixos.y.toFixed(2)}</strong>
            </div>

            <div>
              <span>Eixo Z</span>
              <strong>{eixos.z.toFixed(2)}</strong>
            </div>
          </div>

          <IonButton
            expand="block"
            color={ativo ? 'danger' : 'success'}
            onClick={ativo ? parar : iniciar}
          >
            {ativo ? 'Desativar sensor' : 'Ativar sensor'}
          </IonButton>

          <IonButton
            expand="block"
            fill="outline"
            onClick={() => setMovimentos(0)}
          >
            Zerar contador
          </IonButton>

          {mensagem && (
            <p className="erro">{mensagem}</p>
          )}

          <footer>
            Ionic React · TypeScript · Capacitor Motion
          </footer>
        </main>
      </IonContent>
    </IonPage>
  );
};

export default Home;
