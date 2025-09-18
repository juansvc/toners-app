import * as React from "react"
import Svg, { Defs, FeColorMatrix, Filter, Image } from "react-native-svg"
const Ezvis = () => (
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
export default Ezvis
