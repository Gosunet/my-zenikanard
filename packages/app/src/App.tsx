import React, { useState, useRef, Suspense, FC, PropsWithChildren } from 'react'
import cn from 'classnames'
import svgExport from 'save-svg-as-png'
import { getAsset } from './assets'
import {
  layers,
  Layer,
  getLayerAssets,
  getCategoryLayers,
  getDefaultLayer,
} from './duck'

import { ReactComponent as Random } from './icons/random.svg'
import { ReactComponent as Trash } from './icons/trash.svg'
import { ReactComponent as Download } from './icons/download.svg'
import { ReactComponent as ByZenika } from './icons/byzenika.svg'
import { ReactComponent as Netlify } from './icons/netlify.svg'

import AssetButton from './components/AssetButton'
import UpdateApp from './components/UpdateApp'
import Web3Connector from './components/Web3Connector'
import Mint from './components/Mint'

import { Web3ReactProvider } from '@web3-react/core'
import { EthersProviderAdapter } from '@alchemy/aa-ethers'

import Web3 from 'web3'

import useAssets from './useAssets'
import styles from './App.module.css'
import Loader from './components/Loader'

function App() {
  const svgElement = useRef<SVGSVGElement>(null)
  const [selectedLayer, setSelectedLayer] = useState<Layer>(getDefaultLayer())
  const { selectedAssets, addAsset, randomize, reset } = useAssets()
  const [isLoading, setIsLoading] = useState(false)

  const isAssetsSelected = (assetName?: string) => {
    if (!selectedLayer) return false
    const selectedAsset = selectedAssets[selectedLayer.id]
    if (!assetName) return !selectedAsset
    return selectedAsset === assetName
  }

  const download = () => {
    svgExport.saveSvgAsPng(svgElement?.current, 'zenikanard.png')
  }

    const getLibrary: Parameters<typeof Web3ReactProvider>[0]['getLibrary'] = 
      (provider) => {
       return new Web3(provider)
      }
  return (
    <Web3ReactProvider getLibrary={getLibrary}>
      <div className={styles.app}>
        <div className={styles.background}></div>

        <div className={styles.header}>
          <Web3Connector />
          <div className={styles.title}>
            Pimp My <span className={styles.titleInner}>Duck</span>
            <ByZenika className={styles.byZenika} />
          </div>
        </div>
        <main className={styles.main}>
          { isLoading ? <Loader /> : null }
          <div className={styles.canvas}>
            <svg
              ref={svgElement}
              width="2000"
              height="2000"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 2000 2000"
            >
              {layers.map((layer: Layer) => {
                let Asset
                if (!layer.name) {
                  Asset = getAsset(layer.id)
                } else {
                  Asset = getAsset(selectedAssets[layer.id])
                }
                return (
                  Asset && (
                    <Suspense key={layer.id} fallback={null}>
                      <Asset />
                    </Suspense>
                  )
                )
              })}
            </svg>
          </div>
          <div className={cn(styles.categories, styles.categoriesLeft)}>
            <div className={styles.categoriesInner}>
              {getCategoryLayers().map((layer) => {
                if (!selectedLayer) return undefined
                return (
                  <button
                    key={layer.id}
                    onClick={() => setSelectedLayer(layer)}
                    className={cn(styles.categoryButton, {
                      [styles.selected]: layer.id === selectedLayer.id,
                    })}
                  >
                    {layer.name}
                  </button>
                )
              })}
            </div>
          </div>
          <div className={cn(styles.categories, styles.categoriesRight)}>
            <div className={styles.categoriesInner}>
              <AssetButton
                onClick={addAsset}
                layer={selectedLayer}
                selected={isAssetsSelected(undefined)}
              />
              {getLayerAssets(selectedLayer?.id).map((assetName, index) => (
                <AssetButton
                  key={index}
                  assetName={assetName}
                  onClick={addAsset}
                  layer={selectedLayer}
                  selected={isAssetsSelected(assetName)}
                />
              ))}
            </div>
          </div>
          <div className={styles.actions}>
            <button
              className={styles.circle}
              onClick={reset}
              title="Reset"
              aria-label="Reset"
            >
              <Trash height="24px" width="24px" />
            </button>
            <button
              className={styles.circle}
              onClick={randomize}
              title="Random"
              aria-label="Random"
            >
              <Random height="24px" width="24px" />
            </button>
            <button
              className={styles.circle}
              onClick={download}
              title="Download"
              aria-label="Download"
            >
              <Download height="24px" width="24px" />
            </button>

            <Mint svgRef={svgElement} setIsLoading={setIsLoading}/>
          </div>
          <UpdateApp />
        </main>
        <a href="https://www.netlify.com/" className={styles.netlify}>
          <Netlify />
        </a>
      </div>
    </Web3ReactProvider>
  )
}

export default App
