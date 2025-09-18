import * as React from "react"
import Svg, { Defs, FeColorMatrix, Filter, Image } from "react-native-svg"
function Dell () {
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
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAACgBAMAAAAlTm4TAAAAHlBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC3KG9qAAAACXRSTlMAgUG/HNXvZabUDvwCAAADrUlEQVR42u2az2sTURDHZ8NKPSYiircapOBNSQ/NbWvYEo/qXnK0BEpuq0ggt4AF6TGNWTP/rdpGZvt+7VYzw0Pmc3xpyKeZffN9s1lQFEVRFEVRFEVRFEVRlH8nzSAe8nOIhoMZdiEWniGuYynUCH8xhShIJ/ibEmJgjjdsYyhUgjsK2De9u3zu9/svwkUa4o7KKtSnXg3r1Td9wv0h6GBz8shfgpz+bgsGQ6zxCgxeYo3rZhny+eJvMUTBK0NcelsMUR0yy4RtRniHH1IyVdfXYohCSgY3mbvFECsQk8ELT4uhvS0og113i6EiicnYHT83XxWVwcLXYigp0/dSMpvM02LoDLHAUkgGC2+L2Z2uxlQudplN5msxXVothGRw6WkxuxP5EW1xdhl6U+L8xhLaVxIyVXZbjitHcNFqISBDdcqdAZlTfLPL0Ls6M6NIZuNZychsHC3mGG6ol65glqE9PHaGdW6csyRkptRi6HPt0l2LyKzgyO7Kduku9y1z8y+fTgybUyRoJhib+4tFBhIjnWeOE5VdOiYZyFtE59xc5ZJJJ43nrcQsHZNM+KuhIrlWOWTSGRLesCamtLpPGft9zhxwnrMS5JF5GBwX0iv3KoNMoE7nzkvqglZZZOBZqEieCGeTeetMKXcO0CqPDF00dpsdOSN8hHwyqTsz6XIiQWoxXDIw8d2zWTjTYYGcMkNPnxmb6UBVlZbBj54cEJYJp0MEMkY6SF7ANkvKAVYZbIZGOWaZTvsidWbcMgfYzDHlAK/MA2xkZU4JskHpnhL4ZWiDNE4J7DIdJBqmBH6ZHMPQLT0BmWHLFnOG/DKjlj3mwCgdx9zUmbSJSDsHSoaJkj6j4aLJTb+9y6TPze/lCbpYZ9aNvrsy73o1nt5f5sNgiBaVZ8sUC/OrIhlbnWRc3OPOVYItuAAJmSnAvE2Ei8h0g72N5gYJmSqjaA7VUkTmOnRooVFORmZJx7lQhIvIVFmL6NxmMjLf25xwSpCRKem328Dm55ehXRIu1DoTkll6f+8nuiAjs4IaSWDelpApoc6ROweEZKaBp2coBwRkqH0QY9dhWEZmcwgmCzsHZGSqx0D4ClUAv4zt4p4btiAisy7bPBpXish8y8DCju8C+GU2rw/BS27kwD5lenW+DgaDk14fPJhTVdf/oClBo8ppzwv8JTTTRvFQ+9mumDE8nPyn2VxCFCS3ORAJc8QqiiLtCnUM0TBeQUREUyRFURRFURRFURRFURTlf+QnqA4RJY39d84AAAAASUVORK5CYII="
      filter="url(#plomo)"
    />
  </Svg>
  )
}
export default Dell
