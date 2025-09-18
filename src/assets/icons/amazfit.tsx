import * as React from "react"
import Svg, { Image, Defs, Filter, FeColorMatrix } from "react-native-svg"
function Amazfit () {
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
export default Amazfit
