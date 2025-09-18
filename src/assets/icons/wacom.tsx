import * as React from "react"
import Svg, { Image, Defs, Filter, FeColorMatrix } from "react-native-svg"
function Wacom () {
  return (
  <Svg width={100} height={70} viewBox="0 0 100 60">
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
      width="85%"
      height="85%"
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAACgBAMAAAAlTm4TAAAAIVBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABt0UjBAAAACnRSTlMAgGC7QBbX75kwmPPcygAAB41JREFUeNrtXMmO00AQrTh4mHAadsgpiG3waSCsORnEppzCjnIKy0jgE1sk8CnsIqeAxKI5kRjsTH0l7nTbbac8DIeUE4k8CRQ7Ef1c9aqrqisB5pjj/8b1ty4iem8aMHWUPqCCV4Epw3Awhj9lNoaLCQxhmig5mEIHpggL0+jHLA9s32FDrljEMQQqoq6NLHYC8oSF45ASLigl3Qd2mJciXyDBUlpJD4EZB128J18VNyDzXV+/B1YcwRCrINDMJlNKhLvfA0bckGs0tGSIZu4kb7wCPmxRT/0YQpSRQIRzLRVfXKbRxqiJNSgZHwHAQMzDNHqhq2INSuaIBwBrZOthgV7eLgc9qplBcwAATpC+2wIWaA/YhjBNM71sYFvrYlfukhTBAkvr1Ap64bopR72HWgug7ltE1BzQG0gDhGm24CdH2+U9gNsB02l3MQ8/3Y6jBmBkmtq6EcWxdxhCcpXQWpXauJSAA91kESVM0/TBXD4dkjt7SCbxkKMHJOCBAVsSzypNU8BUobnggem2ITuVTxgLCRUo0zhtSCCM7CJWKJkVmDzKiXSoTFP3UsH2W3iJkvkNE4fpJjZVZZpiKm5rrdBLggy/ggtkG7OCr24rwRY7wkvg4hg8mDh0ZdAGiExjSWLq0rY8mbXHMPn0ZNHosIJviTy4GJjuqtwB2Pdgh1rdwGe4kohsKSEro/6bMEzipZFpHK3OtYE11NUoa29nEC/Jm34jZrY+8hIs8G80xcyG2kr4wHkgxWHwk9lK/mW18HrsR2eoXozjJ0wY26K01xiLMU/zWlUJlZmMLm1XiZQqceNtQ3Y/1WIi4zfI9tOO/DgERYtdM9s2iFIj4rAWG810OcnogH2WtTP3lFJsfYtv09O2HzaAwFCScHTMF/mqK237E5kZzxrIgF5NfJY7UX5HPJ6Z8YygIXN24rPcJYS5BxHPHgYKqyNcM0zy428PfojE/eAQNc0vEW2pDegof+Nknj+TeTB/RJinR/o9rV8mfBGn88GYeIxwudfkUElLhg83d4qnfjQuHqGbbEetAidKy0I8z3f93aV7dWYlYBCP//epzrLUzSlgARWPf8L+iz+Xa/wH01Q89K0L+6qImx/Zc4vn5vl91SiuH7y+BOyg4gGBiwd2no7j+ez2iw3IG6WaPCkCuKs6q+e58aApQidz86AwiQ1TQulDZJaKHOSG18GUxrh3Y7OU2lHEh17z90PuMI9IswgY/fiuiLCXhyFfXA9tcD/ySMFP+E5I514PcsTd0B36+YtYSfL8yCwdyuVeYrWFsQrqsxO68Bjkg2uIgRPWNZEzmuO1pbnsylTBBDpc156qo0c+swdlrHGBVv+B1IrV181BSjpDG9hAK1xv9OzdVXeFhP6Bt658nxV0JFpb6f4et4uj3+cEHYniUnM4Fm6ufp8TdCRawspiuoktaE+2gRMLZCRqYKOESyTc+FsVeuKxAgUEqLU36ihZA4qO2ooeQL1PHBmT5YNJR21bhwDFgMzs9IiHDVvoqE0MtA2dKwv8Q0qylPZDXZxDOC0iKqpgfjI/yz/lCZZEibiRD4uEzK+aMMpWT4+c0wA+FAmZvtMZWcwm0cZOpkDJjDY8U+VKA/MnQ2dt5XWyQbOTMZBA5iWVK8vsZOimR+NF5krTzZMMOGS1YTRLzjScD4zobjRG7/4mkmFP282NvmCw1hd/0WADAs6NpqXeCBpZ+l0HRpRopoxS6FKWop4AJ7rZ37yVBRYSdIATtzcShTXQBQbrcT3tm2jJveCzRzaFlf3oosAqZMQ9Lwyy5Sk4LUqmDcy4QgtuJRpKZgmYYdaIYZRoNBn+QQb9JUZQSfnvQH6SoWz83ekZ73067s8B5kFB5+xYW1/u0w0xH9y8SE9L/PFiHaaHQr7b7+aV1+z8sMeaod/1QHGGDAOmMzOKGftSxguYFmh94U3/B4Tf4qxkw9Rhdmfjx4OKzQcM8agHs4Hr23dcgjnmmGOOOeaYY44ZgaE61DouyRPNvrj5Ifq9ov4e2vPDcWHlvwMA9bFHNsCyE96aTMM6oGTWkgdBdzG6iktOPKdPKryGrIofT4RMn5IpJpo009FkbusvJeju8pmrDnKYyJj4oFqthot0RsT88OI0+mIIN3ojpNcWHw2vTsviXN7iIQNflRt+ief3eqPC95xY/qFqEIZipBEclk582gCzjEMmMgq3xQIOruhG24uPQxuhsNZBOstWt9jIyIsAILHItni6X8MKlOUZxIIyiYM2Gxm1QHjDgwhrsZHKuBT+qcgB3SC6xUumJshoLdSxE78SZGz5D/zKi4y8oSn872RKO6shejNBRp3W2zNB5jvODhnTnSEyi4jvZkbATRzMTjTVsTU7ZCxcmh0yZUIm73SgzGFIy2yWKC0eMoZarCuFsjjSzMo/lBAcZExZG21R00ZRMTXx1z8UVxxkoDaqGsVXR3cDGG5ooGJYT6bKTluXnSd12clBZg3Rq8pk9KAq9t3RDlzdqCB/rgpyHjKGaj6O6tGwhZu3Kjxk4LLswUpO3P1scTZv4jjIqP8OLTgBYJxWPWz48sxm7S0lYzGOwm7BHHNMH38Air74Rudr3JEAAAAASUVORK5CYII="
      filter="url(#plomo)"
    />
  </Svg>
)
}
export default Wacom
