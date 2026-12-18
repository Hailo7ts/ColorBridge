import { useState } from "react";



const ConvertPage = () => {
  //initialize state to color selected
  const [color, setColor] = useState({
    hex: '',
    label: '',
    name: '',
  });

  //initialize  to closest matching color found
    const [match, setMatch] = useState({
    hex: '',
    label: '',
    name: '',
  });
  //initialize state to brand selected default/initial -> valspar
    const [brand, setBrand] = useState("avery");

  //The convert form currently accepts HEX color values.
  const colorType = "hex";

  //set values of color to input values
  const handleColorChange = e => {
    setColor({ ...color, [e.target.name]: e.target.value });
  };

  //set paint brand
  const handleBrandChange = e => {
    setBrand(e.target.value);

  };

  //function to convert hex/rgb to formatted object rgb 
  function getRGB(digitalColor) {
    let rgb = {
      r: 0,
      g: 0,
      b: 0  
    }

    const colorValue = String(digitalColor).trim();

    if (colorValue.startsWith('rgb')) {
      const values = colorValue.match(/[\d.]+/g);
      if (values && values.length >= 3) {
        rgb.r = parseInt(values[0], 10);
        rgb.g = parseInt(values[1], 10);
        rgb.b = parseInt(values[2], 10);
      }
    } else {
      const cleaned = colorValue.replace(/^#/, '');
      if (/^[0-9a-f]{6}$/i.test(cleaned)) {
        rgb.r = parseInt(cleaned.substring(0, 2), 16);
        rgb.g = parseInt(cleaned.substring(2, 4), 16);
        rgb.b = parseInt(cleaned.substring(4, 6), 16);
      }
    }

    return rgb;
	}

  function rgbToHex(rgb) {
    const toHex = value => Math.max(0, Math.min(255, Number(value) || 0))
      .toString(16)
      .padStart(2, '0');

    return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
  }
	 

  //3d euclidean distance function to find closest match
  function euclideanDistance(color1, arrOfBrands){
    let targetColor = color1
    let minDistance = Infinity
    let closestColor = null


    //loop through brand arrays rgb values
    for (const colorHex of arrOfBrands){
      //console.log('Processing color:', colorHex)
      let currentColor = colorHex
      //console.log('Current color:', currentColor.rgb)

      //euclidean distance formula to find closest match without using sqrt to save processing time
      let distance = 
           Math.pow((targetColor.r - currentColor.rgb.r), 2) +
           Math.pow((targetColor.g - currentColor.rgb.g), 2) +
           Math.pow((targetColor.b - currentColor.rgb.b), 2)
      
    //FLAG `````````````````````````````````````````````````````````````````````````````
           //console.log(currentColor.rgb.r)
      //compare distance to minDistance if less than minDistance set minDistance to distance and closestColor to currentColor
      if(distance < minDistance){
        minDistance = distance
        closestColor = currentColor
      }
    }
    
    return closestColor
  }

  //on submit for hex/rgb color value
  const handleSubmit = async e => {
    e.preventDefault();

    //update color hex value to input for ui display
    setColor({ ...color, hex: color.colorCode });
    setMatch({ hex: '', label: '', name: '' });
    
    //fetch brand selected and retrieve paint colors
    let url = `https://jpederson.com/colornerd/json/${brand}.json` 

    fetch(url)
	    .then(response => response.json())
	    .then(data => {
        let colorBook = data
        const nextBrandArray = []
        const rgbConvertedColor = getRGB(color.colorCode)

        //check if brand uses hex if it does convert to rgb
        if(typeof colorBook[0]?.hex === 'string' && colorBook[0].hex.startsWith('#')){
          //loop through brand array and convert hex to rgb and add to brand array
          colorBook.map(colorBookColor => {
            //convert color from hex to rgb add to brand array
            let convertedColor = getRGB(colorBookColor.hex)
            
            //add rgb to colorBookColor object
            colorBookColor['rgb'] = {r: convertedColor.r, g: convertedColor.g, b: convertedColor.b}

            //add colorBookColor object to brand array
            nextBrandArray.push(colorBookColor)
          })

          //call 3d euclidean distance function to find closest match
          const closestMatch = euclideanDistance(rgbConvertedColor, nextBrandArray)
          setMatch({
            hex: typeof closestMatch?.hex === 'string'
              ? closestMatch.hex
              : rgbToHex(closestMatch?.rgb),
            label: closestMatch?.label || '',
            name: closestMatch?.name || '',
          })
	    } 
      
      //if brand uses rgb then add to brand array
      else{        
        //loop through colorBook
        colorBook.map(colorBookColor => {
          //add rgb to colorBookColor object
          colorBookColor['rgb'] = {r: colorBookColor.hex.r, g: colorBookColor.hex.g, b: colorBookColor.hex.b}
            
          //add to brand array
          nextBrandArray.push(colorBookColor)
        })

          //call 3d euclidean distance function to find closest match
          const closestMatch = euclideanDistance(rgbConvertedColor, nextBrandArray)
          setMatch({
            hex: rgbToHex(closestMatch?.rgb),
            label: closestMatch?.label || '',
            name: closestMatch?.name || '',
          })
      }
  })

      .catch(err => console.log(`Error in fetch: ${err}`))
    
  
    
	  

  };

    return (  
        <div className="bg-[#203162] min-h-screen"> 		
            
          <div className="hero-content mr-auto ml-auto text-center">
            <div className="max-w-md">
              <h1 className="text-[#abd7ff] text-5xl font-bold">Convert Color</h1>
              <p className="text-[#f8f6f1] py-6">
              Put in your color code and choose your paint brand.
              </p>
            </div>
          </div>

          {/* Display Converted Color */}
            <div className="flex justify-evenly mt-10 mb-10"> 
              {/*if color hex empty then display default card color*/}
                {color.hex === "" &&
                    <div className="card lg:card-side w-1/3 bg-[#E0BC00] shadow-sm justify-center">
                      <div className="card-body">
                        <h2 className="card-title">See Your Color!</h2>
                        <p>Choose your preferred paint brand and share your color!</p>
                      </div>
                    </div>
                }

                {/*if color hex NOT empty then display input color info forcard color*/}
                {color.hex != "" &&
                <div className="card lg:card-side w-1/3 bg-base-100  shadow-sm justify-center"
                >

                      <div className="card-body w-1/2" style={{ backgroundColor: color.colorCode }}>
                        <h2 className="card-title">My Color!</h2>
                        <p>{color.colorCode}</p>
                      </div>
                
                      <div className="card-body w-1/2" style={{ backgroundColor: match.hex }}>
                        <h2 className="card-title">My Color In Paint!</h2>
                        <p>{match.hex}</p>
                        {match.name && <p>{match.name}</p>}
                        {match.label && <p>{match.label}</p>}
                      </div>
                
                </div>
                }
            </div>

          {/* User Form Inputs */}
            <div className="flex justify-evenly">           
              <div className="card lg:card-side w-1/3 shadow-sm  card bg-[#a84d69]">       
                <div className="card-body">

                  <form onSubmit={handleSubmit}>
                      {/* HEX or RGB */}
                      {/*<label className="label">Color Value Type
                        <select required name="select-color-value-type" defaultValue="hex" onChange={handleColorTypeChange}>
                          <option className="hex" value="hex">HEX</option>
                          <option className="rgb" value="rgb">RGB</option>
                        </select>   
                      </label>      */}       

                      {/* Paint Brands */}
                      <label className="label">Brand Color
                        <select required name="select-brand" defaultValue="avery" onChange={handleBrandChange}>
                        <option value="avery">avery</option>
                        <option value="behr">behr</option>
                        <option value="benjamin-moore">benjamin-moore</option>
                        <option value="colorhouse">colorhouse</option>
                        <option value="dic">dic</option>
                        <option value="dunn-edwards">dunn-edwards</option>
                        <option value="dutch">dutch</option>
                        <option value="farrow-ball">farrow-ball</option>
                        <option value="hks">hks</option>
                        <option value="hl">hl</option>
                        <option value="ikea">ikea</option>
                        <option value="kilz">kilz</option>
                        <option value="kobra">kobra</option>
                        <option value="mpc">mpc</option>
                        <option value="neenah">neenah</option>
                        <option value="ppg">ppg</option>
                        <option value="ral">ral</option>
                        <option value="sherwin-williams">Sherwin Williams</option>
                        <option value="toyo">toyo</option>
                        <option value="trumatch">trumatch</option>
                        {/*<option value="valspar">Valspar</option>*/}
                        <option value="vista">vista</option>
                        </select>
                      </label>

                      {/* Color Code Input */}
                      <label className="label">Your Color Code
                        {/* check if value type is rgb or hex */}
                        {colorType === "hex" &&
                          <input type="textarea" name="colorCode" placeholder="#000000" className="input input-bordered" onChange={handleColorChange} required />
                        } 

                        {
                        colorType === "rgb" &&
                          <input type="textarea" name="colorCode" placeholder="rgb(255, 255, 255)" className="input input-bordered" onChange={handleColorChange} required />
                        }


                      </label>

                      <button type="submit" className="btn btn-warning" >CONVERT</button>
                  </form>
                </div>
              </div>
            </div>
                      
                      
        </div>
    );
};


export default ConvertPage;
