import * as React from "react"
import Svg, { Defs, FeColorMatrix, Filter, Image } from "react-native-svg"
function Adata (){
  return (
  <Svg width={100} height={60} viewBox="0 0 100 60">
    <Defs>
            <Filter id="plomo">
              <FeColorMatrix
                type="matrix"
                values="0.5 0.5 0.5 0 0.2
                        0.5 0.5 0.5 0 0.2
                        0.5 0.5 0.5 0 0.2
                        0 0 0 1 0"
              />
            </Filter>
          </Defs>
    <Image
      width="100%"
      height="100%"
      href="data:image/png;base64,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"
      filter="url(#plomo)"
    />
  </Svg>
)
}
export default Adata
