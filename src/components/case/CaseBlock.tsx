import './CaseBlock.css';
import { useState } from 'react';
import type { Block } from '../../data/caseTypes';

const states = { loading: 'Загрузка', empty: 'Пусто', error: 'Ошибка', filled: 'Заполнено' };

function ScreenDemo({ id }: { id?: string }) {
  const [state, setState] = useState('filled');
  const [missing, setMissing] = useState(false);
  const file = 'images/states/results-' + state + '-dark.webp';
  return (
    <div id={id} className="state-demo" data-screen="results" data-state={state}>
      <div className="state-demo-controls">
        <div className="state-tabs" role="group" aria-label="Состояние экрана">
          {Object.entries(states).map(([key, label]) => (
            <button
              key={key}
              className={state === key ? 'state-tab is-active' : 'state-tab'}
              type="button"
              aria-pressed={state === key}
              onClick={() => {
                if (state !== key) {
                  setMissing(false);
                  setState(key);
                }
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="state-demo-screen">
        <img
          key={file}
          className="state-demo-img"
          src={'/' + file}
          alt="Экран выдачи рейсов TripTap"
          hidden={missing}
          onError={() => setMissing(true)}
        />
        <span className="state-demo-missing">{missing && 'Нет файла: ' + file}</span>
      </div>
    </div>
  );
}

export default function CaseBlock({ block }: { block: Block }) {
  const id = block.anchor?.id;
  switch (block.kind) {
    case 'text':
      return (
        <p id={id} className="case-card-text">
          {block.bold && <strong>{block.bold}</strong>}
          {block.text}
        </p>
      );
    case 'list':
      return (
        <ul id={id} className="case-list">
          {block.items.map(({ bold, text }) => (
            <li key={text}>
              {bold && <strong>{bold}</strong>}
              {text}
            </li>
          ))}
        </ul>
      );
    case 'image':
    case 'gallery':
      return (
        <figure id={id} className="case-figure">
          {(block.kind === 'image' ? [block] : block.images).map(({ src, alt, zoom }) => (
            <img key={src} className="case-image-static-img" src={src} alt={alt} data-zoom-src={zoom} />
          ))}
        </figure>
      );
    case 'video':
      return <video id={id} controls src={block.src} aria-label={block.label} />;
    case 'quote':
      return (
        <blockquote id={id} className="case-quote">
          <p className="case-quote-text">{block.text}</p>
          <cite className="case-quote-cite">{block.cite}</cite>
        </blockquote>
      );
    case 'placeholder':
      return (
        <div
          id={id}
          className={block.first ? 'case-placeholder case-placeholder--first' : 'case-placeholder'}
          aria-hidden="true"
        >
          <span className="case-placeholder-label">{block.label}</span>
          <span className="case-placeholder-hint">{block.hint}</span>
        </div>
      );
    case 'demo':
      return <ScreenDemo id={id} />;
  }
}
